// Carregamentos que variam no tempo, aplicados aos nós da malha dinâmica.
import { gustSignal, quakeSignal } from "./signals.js";

const TAU = 2 * Math.PI;

export const DYNAMIC_LOADS = [
  { id: "harmonica", label: "Máquina", amp: { label: "Força", unit: "kN", min: 1, max: 200, step: 1, value: 10 }, extra: { label: "Frequência", unit: "Hz", min: 0.2, max: 40, step: 0.1, value: 4 }, hint: "Motor desbalanceado: ele parte do repouso, acelera até a frequência escolhida e pode atravessar a ressonância no caminho." },
  { id: "impacto", label: "Impacto", amp: { label: "Força de pico", unit: "kN", min: 1, max: 1000, step: 1, value: 60 }, extra: { label: "Duração", unit: "ms", min: 5, max: 500, step: 5, value: 50 }, hint: "Golpe que sobe rápido e alivia devagar. Depois dele a estrutura vibra livremente." },
  { id: "movel", label: "Veículo", amp: { label: "Peso", unit: "kN", min: 1, max: 600, step: 1, value: 60 }, extra: { label: "Velocidade", unit: "km/h", min: 5, max: 200, step: 5, value: 60 }, hint: "Dois eixos (35% e 65% do peso) cruzam as vigas do nível mais longo, com balanço da suspensão e pista irregular." },
  { id: "vento", label: "Rajada", amp: { label: "Pressão linear", unit: "kN/m", min: 0.1, max: 60, step: 0.1, value: 3 }, extra: { label: "Turbulência", unit: "%", min: 5, max: 40, step: 1, value: 18 }, hint: "Vento turbulento, mais forte no alto: empurra os pilares da esquerda e puxa os da direita. A pressão informada é o pico no topo." },
  { id: "sismo", label: "Sismo", amp: { label: "Aceleração", unit: "g", min: 0.01, max: 2, step: 0.01, value: 0.15 }, extra: { label: "Frequência do solo", unit: "Hz", min: 0.5, max: 8, step: 0.1, value: 2.5 }, hint: "A base treme na horizontal e, com metade da força, na vertical. Solo mole vibra perto de 1 Hz; rocha, acima de 5 Hz." },
];

const isColumn = ({ c }) => Math.abs(c) < 0.5;
const isLevel = ({ s }) => Math.abs(s) < 0.01;

/** Partida do motor: a rotação sobe até a nominal e a força cresce com o quadrado dela. */
function machineWave(frequency, start) {
  return (t) => {
    if (t < start) return (t / start) ** 2 * Math.sin((Math.PI * frequency * t * t) / start);
    return Math.sin(TAU * frequency * (t - start / 2));
  };
}

/** Golpe: sobe rápido e alivia devagar. */
const impactWave = (duration) => (t) => {
  const rise = duration / 3;
  if (t < rise) return Math.sin((Math.PI * t) / (2 * rise));
  return t < duration ? Math.cos((Math.PI * (t - rise)) / (2 * (duration - rise))) : 0;
};

/** Roda sobre pista irregular: balanço da suspensão e trepidação do eixo. */
const wheelFactor = (t, phase) => 1 + 0.12 * Math.sin(TAU * 2.2 * t + phase) + 0.05 * Math.sin(TAU * 11 * t + 2 * phase);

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
    const start = Math.min(3, 60 / extra);
    const wave = type === "harmonica" ? machineWave(extra, start) : impactWave(pulse);
    return {
      // Em rotações altas o regime é mais curto, para o cálculo acompanhar cada ciclo.
      duration: type === "harmonica" ? start + Math.min(Math.max(settle, 6 / extra), 120 / extra) : pulse + settle,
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
    const base = Math.min(3.5, length / 2);
    const axles = (t) =>
      [
        { x: start + speed * t, load: 0.35 * amp * wheelFactor(t, 0) },
        { x: start + speed * t - base, load: 0.65 * amp * wheelFactor(t, 1.8) },
      ].filter(({ x }) => x >= start && x <= start + length);
    return {
      duration: (length + base) / speed + settle * 0.6,
      maxStep: length / speed / 80,
      monitor: { dof: node.dofs[1], x: node.x, y: node.y, lateral: false },
      force: (t) => {
        const F = zero();
        axles(t).forEach(({ x, load }) => {
          const k = Math.max(1, path.findIndex((index) => mesh.nodes[index].x >= x));
          const a = mesh.nodes[path[k - 1]];
          const b = mesh.nodes[path[k]];
          const share = (x - a.x) / (b.x - a.x);
          if (a.dofs[1] >= 0) F[a.dofs[1]] -= load * (1 - share);
          if (b.dofs[1] >= 0) F[b.dofs[1]] -= load * share;
        });
        return F;
      },
      markers: (t) => axles(t).map(({ x, load }) => ({ x, y: node.y, fx: 0, fy: load, max: amp * 0.76 })),
    };
  }

  const top = mesh.nodes
    .filter((node) => node.dofs[0] >= 0)
    .reduce((best, node) => (node.y > best.y ? node : best));
  const monitor = { dof: top.dofs[0], x: top.x, y: top.y, lateral: true };

  if (type === "vento") {
    const columns = mesh.elements.filter(isColumn);
    if (!columns.length) return { reason: "A rajada age sobre pilares. Desenhe pelo menos um no editor." };
    const xs = columns.map((element) => mesh.nodes[element.i].x);
    const edges = [...new Set([Math.min(...xs), Math.max(...xs)])];
    const ground = Math.min(...mesh.nodes.map((node) => node.y));
    const height = Math.max(top.y - ground, 0.1);
    // Lei de potência p = 0,15 na velocidade, portanto 0,30 na pressão; sucção de 60% a sotavento.
    const pressure = ({ y }, side) => amp * (side ? 0.6 : 1) * Math.max(0.1, (y - ground) / height) ** 0.3;
    const shape = zero();
    const points = new Map();
    columns.forEach((element) => {
      const side = edges.findIndex((x) => Math.abs(mesh.nodes[element.i].x - x) < 0.01);
      if (side < 0) return;
      [element.i, element.j].forEach((index) => {
        const node = mesh.nodes[index];
        if (node.dofs[0] < 0) return;
        shape[node.dofs[0]] += (pressure(node, side) * element.L) / 2;
        points.set(index, { x: node.x, y: node.y, p: pressure(node, side) });
      });
    });
    const duration = Math.max(12, settle);
    const gust = gustSignal(extra / 100, duration);
    return {
      duration,
      maxStep: 0.02,
      monitor,
      force: (t) => {
        const now = gust(t);
        return shape.map((value) => value * now);
      },
      markers: (t) => {
        const now = gust(t);
        return [...points.values()].map(({ x, y, p }) => ({ x, y, fx: p * now, fy: 0, max: amp }));
      },
    };
  }

  const duration = 14;
  const directions = [
    { dof: 0, share: 1, signal: quakeSignal(extra, duration, 7919) },
    { dof: 1, share: 0.5, signal: quakeSignal(Math.min(12, extra * 1.6), duration, 104729) },
  ];
  return {
    duration,
    maxStep: 0.012,
    monitor,
    force: (t) => {
      const F = zero();
      directions.forEach(({ dof, share, signal }) => {
        const acceleration = share * amp * 9.81 * signal(t);
        mesh.nodes.forEach(({ dofs }) => {
          if (dofs[dof] >= 0) F[dofs[dof]] = -M[dofs[dof]] * acceleration;
        });
      });
      return F;
    },
    markers: () => [],
  };
}