// Carregamentos que variam no tempo, aplicados aos nós da malha dinâmica.
const TAU = 2 * Math.PI;

export const DYNAMIC_LOADS = [
  { id: "harmonica", label: "Máquina", amp: { label: "Força", unit: "kN", min: 1, max: 200, step: 1, value: 10 }, extra: { label: "Frequência", unit: "Hz", min: 0.2, max: 40, step: 0.1, value: 4 }, hint: "Força que oscila sem parar, como um motor desbalanceado." },
  { id: "impacto", label: "Impacto", amp: { label: "Força de pico", unit: "kN", min: 1, max: 1000, step: 1, value: 60 }, extra: { label: "Duração", unit: "ms", min: 5, max: 500, step: 5, value: 50 }, hint: "Golpe único e curto. Depois dele a estrutura vibra livremente." },
  { id: "movel", label: "Veículo", amp: { label: "Peso", unit: "kN", min: 1, max: 600, step: 1, value: 60 }, extra: { label: "Velocidade", unit: "km/h", min: 5, max: 200, step: 5, value: 60 }, hint: "Carga que atravessa as vigas do nível mais longo." },
  { id: "vento", label: "Rajada", amp: { label: "Pressão linear", unit: "kN/m", min: 0.1, max: 60, step: 0.1, value: 3 }, hint: "Vento lateral variável sobre os pilares da esquerda." },
  { id: "sismo", label: "Sismo", amp: { label: "Aceleração", unit: "g", min: 0.01, max: 2, step: 0.01, value: 0.15 }, hint: "A base treme na horizontal e a massa da estrutura reage." },
];

const isColumn = ({ c }) => Math.abs(c) < 0.5;
const isLevel = ({ s }) => Math.abs(s) < 0.01;

/** Sinal sísmico sintético e reproduzível, com pico igual a 1. */
const QUAKE = [[0.9, 0.7, 0.2], [1.7, 1, 1.9], [2.9, 0.9, 4.1], [4.6, 0.6, 0.8], [7.3, 0.4, 2.6]];
const quakeRaw = (t) => {
  const envelope = t < 1.5 ? (t / 1.5) ** 2 : t < 5 ? 1 : Math.exp(-0.6 * (t - 5));
  return envelope * QUAKE.reduce((sum, [f, a, phase]) => sum + a * Math.sin(TAU * f * t + phase), 0);
};
const QUAKE_PEAK = Math.max(...Array.from({ length: 1200 }, (_, i) => Math.abs(quakeRaw(i / 120))));

const gust = (t) =>
  Math.min(1, t / 0.6) *
  (0.7 + 0.13 * Math.sin(TAU * 0.45 * t) + 0.1 * Math.sin(TAU * 1.1 * t + 1) + 0.07 * Math.sin(TAU * 2.3 * t + 2));

/** Maior sequência contínua de barras horizontais no mesmo nível. */
function longestPath(mesh) {
  const paths = [];
  mesh.elements
    .filter(isLevel)
    .map((element) => (element.c > 0 ? [element.i, element.j] : [element.j, element.i]))
    .sort((a, b) => mesh.nodes[a[0]].x - mesh.nodes[b[0]].x)
    .forEach(([from, to]) => {
      const path = paths.find((nodes) => nodes.at(-1) === from);
      if (path) path.push(to);
      else paths.push([from, to]);
    });
  const span = (nodes) => mesh.nodes[nodes.at(-1)].x - mesh.nodes[nodes[0]].x;
  return paths.sort((a, b) => span(b) - span(a) || mesh.nodes[b[0]].y - mesh.nodes[a[0]].y)[0];
}

/** Barra que recebe máquina e impacto: a escolhida ou a viga mais longa. */
export function targetMember(model, id) {
  const chosen = model.members.find((member) => member.id === id);
  if (chosen) return chosen.id;
  const nodes = new Map(model.nodes.map((node) => [node.id, node]));
  const size = ({ a, b }) => {
    const dx = Math.abs(nodes.get(b).x - nodes.get(a).x);
    const dy = Math.abs(nodes.get(b).y - nodes.get(a).y);
    return Math.hypot(dx, dy) + (dx > dy ? 1000 : 0);
  };
  return [...model.members].sort((a, b) => size(b) - size(a))[0].id;
}

export function buildExcitation(model, mesh, M, { type, amp, extra, target }, period) {
  const zero = () => new Float64Array(mesh.size);
  const settle = Math.min(Math.max(12 * period, 1.5), 8);

  if (type === "harmonica" || type === "impacto") {
    const id = targetMember(model, target);
    const own = mesh.elements.filter((element) => element.member === id);
    const middle = own[own.length / 2 - 1];
    const node = mesh.nodes[middle.j];
    const lateral = isColumn(middle);
    const dof = node.dofs[lateral ? 0 : 1];
    const sign = lateral ? 1 : -1;
    const pulse = extra / 1000;
    const wave =
      type === "harmonica"
        ? (t) => Math.sin(TAU * extra * t)
        : (t) => (t < pulse ? Math.sin((Math.PI * t) / pulse) : 0);
    return {
      duration: type === "harmonica" ? Math.min(Math.max(settle * 1.4, 6 / extra), 14) : pulse + settle,
      maxStep: type === "harmonica" ? 1 / (24 * extra) : pulse / 12,
      monitor: { dof, x: node.x, y: node.y, lateral },
      force: (t) => {
        const F = zero();
        F[dof] = sign * amp * wave(t);
        return F;
      },
      markers: (t) => [{ x: node.x, y: node.y, fx: lateral ? amp * wave(t) : 0, fy: lateral ? 0 : amp * wave(t), max: amp }],
    };
  }

  if (type === "movel") {
    const path = longestPath(mesh);
    if (!path) return { reason: "O veículo precisa de uma viga horizontal. Desenhe uma no editor." };
    const start = mesh.nodes[path[0]].x;
    const length = mesh.nodes[path.at(-1)].x - start;
    const speed = extra / 3.6;
    const free = path.filter((node) => mesh.nodes[node].dofs[1] >= 0);
    const middle = [...free].sort(
      (a, b) =>
        Math.abs(mesh.nodes[a].x - start - length / 2) - Math.abs(mesh.nodes[b].x - start - length / 2),
    )[0];
    const node = mesh.nodes[middle];
    return {
      duration: length / speed + settle * 0.6,
      maxStep: length / speed / 80,
      monitor: { dof: node.dofs[1], x: node.x, y: node.y, lateral: false },
      force: (t) => {
        const F = zero();
        const x = start + speed * t;
        for (let k = 0; k < path.length - 1; k += 1) {
          const a = mesh.nodes[path[k]];
          const b = mesh.nodes[path[k + 1]];
          if (x < a.x || x > b.x) continue;
          const share = (x - a.x) / (b.x - a.x);
          if (a.dofs[1] >= 0) F[a.dofs[1]] -= amp * (1 - share);
          if (b.dofs[1] >= 0) F[b.dofs[1]] -= amp * share;
          break;
        }
        return F;
      },
      markers: (t) => (speed * t <= length ? [{ x: start + speed * t, y: node.y, fx: 0, fy: amp, max: amp }] : []),
    };
  }

  const top = mesh.nodes
    .filter((node) => node.dofs[0] >= 0)
    .reduce((best, node) => (node.y > best.y ? node : best));
  const monitor = { dof: top.dofs[0], x: top.x, y: top.y, lateral: true };

  if (type === "vento") {
    const columns = mesh.elements.filter(isColumn);
    if (!columns.length) return { reason: "A rajada age sobre pilares. Desenhe pelo menos um no editor." };
    const edge = Math.min(...columns.map((element) => mesh.nodes[element.i].x));
    const windward = columns.filter((element) => Math.abs(mesh.nodes[element.i].x - edge) < 0.01);
    const shape = zero();
    windward.forEach((element) =>
      [element.i, element.j].forEach((index) => {
        const dof = mesh.nodes[index].dofs[0];
        if (dof >= 0) shape[dof] += (amp * element.L) / 2;
      }),
    );
    const points = [...new Set(windward.map((element) => element.j))].map((index) => mesh.nodes[index]);
    return {
      duration: Math.max(8, settle),
      monitor,
      force: (t) => shape.map((value) => value * gust(t)),
      markers: (t) => points.map(({ x, y }) => ({ x, y, fx: amp * gust(t), fy: 0, max: amp })),
    };
  }

  const horizontal = new Set(mesh.nodes.map((node) => node.dofs[0]).filter((dof) => dof >= 0));
  const inertia = Float64Array.from(M, (mass, dof) => (horizontal.has(dof) ? -mass * amp * 9.81 : 0));
  return {
    duration: 9,
    maxStep: 0.012,
    monitor,
    force: (t) => inertia.map((value) => (value * quakeRaw(t)) / QUAKE_PEAK),
    markers: () => [],
    };
}