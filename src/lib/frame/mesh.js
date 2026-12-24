// Malha de elementos de pórtico plano. Unidades: kN, m e rad; y para cima.
import { zeros } from "./linear.js";
import { memberProps } from "./materials.js";

const FIXED_DOFS = { fixed: [0, 1, 2], pinned: [0, 1], roller: [1] };

/** Divide cada barra em `div` elementos e numera os deslocamentos livres. */
export function buildMesh(model, div = 1, cracked = false) {
  const nodes = [];
  const index = new Map();
  const addNode = (data) => nodes.push({ fx: 0, fy: 0, support: null, ...data }) - 1;
  const byId = new Map(model.nodes.map((node) => [node.id, node]));

  const mainNode = (id) => {
    if (!index.has(id)) index.set(id, addNode(byId.get(id)));
    return index.get(id);
  };

  const elements = [];
  model.members.forEach((member) => {
    const a = byId.get(member.a);
    const b = byId.get(member.b);
    const props = memberProps(member);
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    const c = (b.x - a.x) / length;
    const s = (b.y - a.y) / length;
    // Concreto fissurado: rigidez aproximada da NBR 6118 (vigas 0,4 EI e pilares 0,8 EI).
    if (cracked && props.crack) props.I *= Math.abs(c) < 0.5 ? 0.8 : 0.4;
    const load = member.q + (model.selfWeight ? props.weight : 0);
    let from = mainNode(member.a);

    for (let k = 1; k <= div; k += 1) {
      const t = k / div;
      const to =
        k === div ? mainNode(member.b) : addNode({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      elements.push({
        member: member.id,
        i: from,
        j: to,
        start: ((k - 1) / div) * length,
        L: length / div,
        c,
        s,
        props,
        load,
        // Carga vertical decomposta nos eixos da barra.
        px: -load * s,
        py: -load * c,
      });
      from = to;
    }
  });

  let size = 0;
  nodes.forEach((node) => {
    const fixed = FIXED_DOFS[node.support] ?? [];
    node.dofs = [0, 1, 2].map((dof) => (fixed.includes(dof) ? -1 : size++));
  });

  elements.forEach((element) => {
    element.dofs = [...nodes[element.i].dofs, ...nodes[element.j].dofs];
    element.B = endForceMatrix(element);
    const { px, py, L } = element;
    element.fef = [(-px * L) / 2, (-py * L) / 2, (-py * L * L) / 12, (-px * L) / 2, (-py * L) / 2, (py * L * L) / 12];
  });

  return { nodes, elements, size, index };
}

/** Forças de extremidade no eixo local a partir de deslocamentos globais (k·T). */
function endForceMatrix({ L, c, s, props: { E, A, I } }) {
  const a = (E * A) / L;
  const b = (12 * E * I) / L ** 3;
  const d = (6 * E * I) / L ** 2;
  const e = (4 * E * I) / L;
  const k = [
    [a, 0, 0, -a, 0, 0],
    [0, b, d, 0, -b, d],
    [0, d, e, 0, -d, e / 2],
    [-a, 0, 0, a, 0, 0],
    [0, -b, -d, 0, b, -d],
    [0, d, e / 2, 0, -d, e],
  ];
  return k.map((row) => [
    row[0] * c - row[1] * s,
    row[0] * s + row[1] * c,
    row[2],
    row[3] * c - row[4] * s,
    row[3] * s + row[4] * c,
    row[5],
  ]);
}

const toGlobal = ([a, b, m, d, e, n], { c, s }) => [a * c - b * s, a * s + b * c, m, d * c - e * s, d * s + e * c, n];

export function stiffness(mesh) {
  const K = zeros(mesh.size);
  mesh.elements.forEach((element) => {
    for (let col = 0; col < 6; col += 1) {
      const J = element.dofs[col];
      if (J < 0) continue;
      const column = toGlobal(element.B.map((row) => row[col]), element);
      column.forEach((value, row) => {
        const I = element.dofs[row];
        if (I >= 0) K[I][J] += value;
      });
    }
  });
  return K;
}

/** Soma a rigidez geométrica (efeito P-Delta): compressão amolece, tração enrijece. `axial` em kN, tração positiva. */
export function addGeometricStiffness(K, mesh, axial) {
  mesh.elements.forEach(({ L, c, s, dofs }, e) => {
    const k = axial[e] / (30 * L);
    const local = [
      [36, 3 * L, -36, 3 * L],
      [3 * L, 4 * L * L, -3 * L, -L * L],
      [-36, -3 * L, 36, -3 * L],
      [3 * L, -L * L, -3 * L, 4 * L * L],
    ];
    const T = [
      [-s, c, 0, 0, 0, 0],
      [0, 0, 1, 0, 0, 0],
      [0, 0, 0, -s, c, 0],
      [0, 0, 0, 0, 0, 1],
    ];
    dofs.forEach((I, row) => {
      dofs.forEach((J, col) => {
        if (I < 0 || J < 0) return;
        let sum = 0;
        for (let p = 0; p < 4; p += 1) for (let q = 0; q < 4; q += 1) sum += T[p][row] * local[p][q] * T[q][col];
        K[I][J] += k * sum;
      });
    });
  });
}

export function staticLoad(mesh) {
  const F = new Float64Array(mesh.size);
  const add = (dof, value) => {
    if (dof >= 0) F[dof] += value;
  };
  mesh.nodes.forEach((node) => {
    add(node.dofs[0], node.fx);
    add(node.dofs[1], -node.fy);
  });
  mesh.elements.forEach((element) =>
    toGlobal(element.fef, element).forEach((value, k) => add(element.dofs[k], -value)),
  );
  return F;
}

export const elementDisplacements = (element, u) => element.dofs.map((dof) => (dof < 0 ? 0 : u[dof]));

/** Forças de extremidade locais [Fx, Fy, M, Fx, Fy, M], já com as cargas do vão. */
export const endForces = (element, d) =>
  element.B.map((row, k) => row.reduce((sum, value, i) => sum + value * d[i], element.fef[k]));

/** Reações [Rx, Ry, M] que o elemento devolve aos seus dois nós. */
export const globalEndForces = (element, forces) => toGlobal(forces, element);

/** Deslocamento global no ponto x do elemento: curva cúbica mais a flecha da carga do vão. */
export function displacementAt(element, d, x) {
  const { L, c, s, props, py } = element;
  const t = x / L;
  const u1 = d[0] * c + d[1] * s;
  const v1 = -d[0] * s + d[1] * c;
  const u2 = d[3] * c + d[4] * s;
  const v2 = -d[3] * s + d[4] * c;
  const u = u1 + (u2 - u1) * t;
  const v =
    v1 * (1 - 3 * t * t + 2 * t ** 3) +
    d[2] * L * (t - 2 * t * t + t ** 3) +
    v2 * (3 * t * t - 2 * t ** 3) +
    d[5] * L * (t ** 3 - t * t) +
    (py * x * x * (L - x) ** 2) / (24 * props.E * props.I);
  return { dx: u * c - v * s, dy: u * s + v * c };
}