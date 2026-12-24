// Modelo do editor: nós, barras e operações de desenho (sempre devolvem um modelo novo).
import { DEFAULT_SECTION } from "./materials.js";

export const GRID = 0.5;
export const MAX_MEMBERS = 30;
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < 0.01;

export const snap = ({ x, y }) => ({
  x: Math.min(60, Math.max(-20, Math.round(x / GRID) * GRID)),
  y: Math.min(40, Math.max(0, Math.round(y / GRID) * GRID)),
});

export const emptyModel = () => ({ next: 1, selfWeight: true, nodes: [], members: [] });

/** Posição relativa (0 a 1) do ponto sobre a barra, ou null se estiver fora dela. */
function positionOn(a, b, p) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / length ** 2;
  const off = Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) / length;
  return off < 0.01 && t > 0.001 && t < 0.999 ? t : null;
}

const nodeOf = (model, id) => model.nodes.find((node) => node.id === id);

function ensureNode(model, p) {
  const existing = model.nodes.find((node) => near(node, p));
  if (existing) return [model, existing.id];

  const id = `n${model.next}`;
  const node = { id, x: p.x, y: p.y, support: p.y === 0 ? "fixed" : null, fx: 0, fy: 0 };
  const host = model.members.find((member) => positionOn(nodeOf(model, member.a), nodeOf(model, member.b), p) !== null);
  const members = host
    ? model.members.flatMap((member) =>
        member === host
          ? [{ ...host, b: id }, { ...host, id: `b${model.next + 1}`, a: id }]
          : [member],
      )
    : model.members;
  return [{ ...model, next: model.next + 2, nodes: [...model.nodes, host ? { ...node, support: null } : node], members }, id];
}

const linked = (model, a, b) =>
  model.members.some((member) => (member.a === a && member.b === b) || (member.a === b && member.b === a));

export function addMember(model, from, to, section = DEFAULT_SECTION) {
  if (near(from, to)) return model;
  let [next, first] = ensureNode(model, from);
  let last;
  [next, last] = ensureNode(next, to);
  const a = nodeOf(next, first);
  const b = nodeOf(next, last);

  const stops = next.nodes
    .map((node) => ({ id: node.id, t: node.id === first ? 0 : node.id === last ? 1 : positionOn(a, b, node) }))
    .filter((stop) => stop.t !== null)
    .sort((p, q) => p.t - q.t);

  const members = [...next.members];
  let counter = next.next;
  stops.slice(1).forEach((stop, k) => {
    if (linked(next, stops[k].id, stop.id)) return;
    members.push({ q: 0, ...section, id: `b${counter}`, a: stops[k].id, b: stop.id });
    counter += 1;
  });
  return members.length > MAX_MEMBERS ? model : { ...next, next: counter, members };
}

const prune = (model) => {
  const used = new Set(model.members.flatMap((member) => [member.a, member.b]));
  return { ...model, nodes: model.nodes.filter((node) => used.has(node.id)) };
};

export const patchMember = (model, id, patch) => ({
  ...model,
  members: model.members.map((member) => (member.id === id ? { ...member, ...patch } : member)),
});

export const patchNode = (model, id, patch) => ({
  ...model,
  nodes: model.nodes.map((node) => (node.id === id ? { ...node, ...patch } : node)),
});

/** Move o nó, a menos que ele caia sobre outro. */
export const moveNode = (model, id, p) =>
  model.nodes.some((node) => node.id !== id && near(node, p)) ? model : patchNode(model, id, p);

export const removeItem = (model, { type, id }) =>
  prune({
    ...model,
    members: model.members.filter((member) =>
      type === "member" ? member.id !== id : member.a !== id && member.b !== id,
    ),
  });

/** Nomes de projeto: P para pilares e V para vigas e barras inclinadas. */
export function memberNames(model) {
  let columns = 0;
  let beams = 0;
  return new Map(
    model.members.map((member) => {
      const a = nodeOf(model, member.a);
      const b = nodeOf(model, member.b);
      const vertical = Math.abs(b.y - a.y) > 1.7 * Math.abs(b.x - a.x);
      if (vertical) columns += 1;
      else beams += 1;
      return [member.id, vertical ? `P${columns}` : `V${beams}`];
    }),
  );
}

const BEAM = { ...DEFAULT_SECTION, h: 50 };
const COLUMN = { ...DEFAULT_SECTION, h: 30 };
const STEEL = { ...DEFAULT_SECTION, material: "aco" };

function build(bars, supports = {}) {
  const model = bars.reduce(
    (current, [x1, y1, x2, y2, section, q = 0]) =>
      addMember(current, { x: x1, y: y1 }, { x: x2, y: y2 }, { ...section, q }),
    emptyModel(),
  );
  return {
    ...model,
    nodes: model.nodes.map((node) => ({ ...node, support: supports[`${node.x},${node.y}`] ?? node.support })),
  };
}

export const PRESETS = [
  { id: "portico", label: "Pórtico", create: () => build([[0, 0, 0, 3, COLUMN], [6, 0, 6, 3, COLUMN], [0, 3, 6, 3, BEAM, 15]]) },
  { id: "biapoiada", label: "Viga biapoiada", create: () => build([[0, 0, 6, 0, BEAM, 15]], { "0,0": "pinned", "6,0": "roller" }) },
  { id: "continua", label: "Viga contínua", create: () => build([[0, 0, 5, 0, BEAM, 15], [5, 0, 10, 0, BEAM, 15]], { "0,0": "pinned", "5,0": "roller", "10,0": "roller" }) },
  { id: "balanco", label: "Pilar com balanço", create: () => build([[0, 0, 0, 3, COLUMN], [0, 3, 2.5, 3, BEAM, 10]]) },
  {
    id: "andares",
    label: "Dois andares",
    create: () =>
      build([
        [0, 0, 0, 3, COLUMN], [5, 0, 5, 3, COLUMN], [10, 0, 10, 3, COLUMN],
        [0, 3, 0, 6, COLUMN], [5, 3, 5, 6, COLUMN], [10, 3, 10, 6, COLUMN],
        [0, 3, 5, 3, BEAM, 15], [5, 3, 10, 3, BEAM, 15], [0, 6, 5, 6, BEAM, 10], [5, 6, 10, 6, BEAM, 10],
      ]),
  },
  { id: "galpao", label: "Galpão de aço", create: () => build([[0, 0, 0, 5, STEEL], [12, 0, 12, 5, STEEL], [0, 5, 6, 6.5, STEEL, 3], [6, 6.5, 12, 5, STEEL, 3]]) },
];