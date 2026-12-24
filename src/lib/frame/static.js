// Análise estática linear pelo método da rigidez direta.
import { factor, solve } from "./linear.js";
import { SAFETY, fiberStress, utilization } from "./materials.js";
import {
  buildMesh,
  displacementAt,
  elementDisplacements,
  endForces,
  globalEndForces,
  staticLoad,
  stiffness,
} from "./mesh.js";

const POINTS = 24;

const peak = (samples, value) => samples.reduce((best, item) => (value(item) > value(best) ? item : best));

export function analyze(model) {
  if (!model.members.length) return { ok: false, reason: "Desenhe a primeira barra para começar o cálculo." };
  if (!model.nodes.some((node) => node.support)) {
    return { ok: false, reason: "A estrutura está solta. Coloque pelo menos um apoio." };
  }

  const mesh = buildMesh(model);
  const system = mesh.size ? factor(stiffness(mesh)) : null;
  if (mesh.size && !system) {
    return { ok: false, reason: "Estrutura instável: faltam apoios ou há uma parte desconectada." };
  }
  const u = mesh.size ? solve(system, staticLoad(mesh)) : [];
  const reactions = new Map();

  const members = mesh.elements.map((element) => {
    const { L, c, s, props, px, py } = element;
    const d = elementDisplacements(element, u);
    const forces = endForces(element, d);
    const ends = globalEndForces(element, forces);
    [element.i, element.j].forEach((node, side) => {
      if (!mesh.nodes[node].support) return;
      const total = reactions.get(node) ?? [0, 0, 0];
      reactions.set(node, total.map((value, k) => value + ends[side * 3 + k]));
    });

    const origin = mesh.nodes[element.i];
    const samples = Array.from({ length: POINTS + 1 }, (_, k) => {
      const x = (L * k) / POINTS;
      const N = -(forces[0] + px * x);
      const V = forces[1] + py * x;
      const M = -forces[2] + forces[1] * x + (py * x * x) / 2;
      const stress = fiberStress(props, N, M);
      return {
        pos: x,
        x: origin.x + c * x,
        y: origin.y + s * x,
        ...displacementAt(element, d, x),
        N,
        V,
        M,
        ...stress,
        util: utilization(props, stress),
      };
    });

    const compression = Math.max(0, ...samples.map((item) => -item.N));
    const buckling = (SAFETY * compression * L * L) / (Math.PI ** 2 * props.E * props.I);
    const strength = peak(samples, (item) => item.util).util;
    const tension = Math.max(...samples.map((item) => Math.max(item.top, item.bottom)));

    return {
      id: element.member,
      L,
      props,
      samples,
      strength,
      buckling,
      util: Math.max(strength, buckling),
      cracks: props.crack !== null && tension > props.crack,
      maxM: peak(samples, (item) => Math.abs(item.M)).M,
      maxV: peak(samples, (item) => Math.abs(item.V)).V,
      maxN: peak(samples, (item) => Math.abs(item.N)).N,
      maxStress: Math.max(...samples.map((item) => Math.max(Math.abs(item.top), Math.abs(item.bottom)))),
      maxDisp: Math.max(...samples.map((item) => Math.hypot(item.dx, item.dy))),
    };
  });

  return {
    ok: true,
    members,
    reactions: [...reactions].map(([node, [rx, ry, m]]) => {
      const { id, x, y, support, fx, fy } = mesh.nodes[node];
      return { id, x, y, support, rx: rx - fx, ry: ry + fy, m };
    }),
    maxDisp: Math.max(...members.map((item) => item.maxDisp)),
    critical: peak(members, (item) => item.util),
  };
}