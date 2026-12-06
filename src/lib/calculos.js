// Cálculos de engenharia do Laboratório — funções puras, sem dependências.

export function parseNum(value) {
  const parsed = Number(String(value ?? "").trim().replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function fmt(value, digits = 2) {
  if (!Number.isFinite(value)) return "—";
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/* ---------------- Viga biapoiada ---------------- */

export const BEAM_TYPES = [
  { id: "distribuida", label: "Distribuída" },
  { id: "centro", label: "No meio" },
  { id: "pontual", label: "Em a" },
];

export function solveBeam({ L, type, q, P, a }) {
  if (!(L > 0)) return null;

  if (type === "distribuida") {
    if (!(q > 0)) return null;
    const reaction = (q * L) / 2;
    return { Ra: reaction, Rb: reaction, Vmax: reaction, Mmax: (q * L * L) / 8, xM: L / 2 };
  }

  if (!(P > 0)) return null;

  if (type === "centro") {
    return { Ra: P / 2, Rb: P / 2, Vmax: P / 2, Mmax: (P * L) / 4, xM: L / 2 };
  }

  const pos = Math.min(Math.max(a, 0), L);
  if (pos <= 0 || pos >= L) return null;

  const rest = L - pos;
  const Ra = (P * rest) / L;
  const Rb = (P * pos) / L;
  return { Ra, Rb, Vmax: Math.max(Ra, Rb), Mmax: (P * pos * rest) / L, xM: pos };
}

/** Flecha máxima em mm. Seção retangular (b, h em cm), E em GPa. */
export function beamDeflectionMm({ L, type, q, P, a, b, h, E }) {
  const inertia = ((b * h ** 3) / 12) * 1e-8;
  const modulus = E * 1e9;
  if (!(L > 0) || !(inertia > 0) || !(modulus > 0)) return null;

  let delta = null;
  if (type === "distribuida" && q > 0) {
    delta = (5 * (q * 1000) * L ** 4) / (384 * modulus * inertia);
  } else if (type === "centro" && P > 0) {
    delta = ((P * 1000) * L ** 3) / (48 * modulus * inertia);
  } else if (type === "pontual" && P > 0 && a > 0 && a < L) {
    delta = ((P * 1000) * a ** 2 * (L - a) ** 2) / (3 * modulus * inertia * L);
  }

  return delta === null ? null : delta * 1000;
}

/* ---------------- Viga em balanço ---------------- */

export const CANTILEVER_TYPES = [
  { id: "distribuida", label: "Distribuída" },
  { id: "ponta", label: "Na ponta" },
];

export function solveCantilever({ L, type, q, P }) {
  if (!(L > 0)) return null;

  if (type === "distribuida") {
    if (!(q > 0)) return null;
    return { reaction: q * L, Mmax: (q * L * L) / 2, Vmax: q * L };
  }

  if (!(P > 0)) return null;
  return { reaction: P, Mmax: P * L, Vmax: P };
}

/** Flecha na ponta livre, em mm. Seção retangular (b, h em cm), E em GPa. */
export function cantileverDeflectionMm({ L, type, q, P, b, h, E }) {
  const inertia = ((b * h ** 3) / 12) * 1e-8;
  const modulus = E * 1e9;
  if (!(L > 0) || !(inertia > 0) || !(modulus > 0)) return null;

  let delta = null;
  if (type === "distribuida" && q > 0) {
    delta = ((q * 1000) * L ** 4) / (8 * modulus * inertia);
  } else if (P > 0) {
    delta = ((P * 1000) * L ** 3) / (3 * modulus * inertia);
  }

  return delta === null ? null : delta * 1000;
}

/* ---------------- Pilar de concreto (NBR 6118, simplificado) ---------------- */

export const COLUMN_GAMMAS = { gammaF: 1.4, gammaC: 1.4, gammaS: 1.15 };

export function solveColumn({ Nk, fck, fyk, b, h }) {
  if (!(Nk > 0) || !(fck > 0) || !(fyk > 0) || !(b > 0) || !(h > 0)) return null;

  const { gammaF, gammaC, gammaS } = COLUMN_GAMMAS;
  const area = b * h;
  const Nd = gammaF * Nk;
  const fcd = fck / gammaC;
  const fyd = fyk / gammaS;
  const concrete = (0.85 * fcd * area) / 10;
  const needed = ((Nd - concrete) * 10) / fyd;
  const minSteel = Math.max(0.004 * area, (0.15 * Nd * 10) / fyd);
  const adopted = Math.max(needed, minSteel);

  return {
    area,
    Nd,
    fcd,
    fyd,
    concrete,
    needed: Math.max(needed, 0),
    minSteel,
    adopted,
    ratio: (adopted / area) * 100,
    concreteAlone: needed <= 0,
    tooThin: Math.min(b, h) < 19,
    overMax: adopted > 0.08 * area,
  };
}

/* ---------------- Propriedades de seção (cm) ---------------- */

export const SECTION_SHAPES = [
  { id: "retangular", label: "Retangular" },
  { id: "circular", label: "Circular" },
  { id: "tubular", label: "Tubular" },
];

export function sectionProps({ shape, b, h, d, D }) {
  if (shape === "retangular") {
    if (!(b > 0) || !(h > 0)) return null;
    const area = b * h;
    const Ix = (b * h ** 3) / 12;
    return {
      area,
      Ix,
      Iy: (h * b ** 3) / 12,
      Wx: (b * h ** 2) / 6,
      i: Math.sqrt(Ix / area),
    };
  }

  if (shape === "circular") {
    if (!(d > 0)) return null;
    const area = (Math.PI * d ** 2) / 4;
    const Ix = (Math.PI * d ** 4) / 64;
    return { area, Ix, Iy: Ix, Wx: (Math.PI * d ** 3) / 32, i: d / 4 };
  }

  if (!(D > 0) || !(d > 0) || d >= D) return null;
  const area = (Math.PI * (D ** 2 - d ** 2)) / 4;
  const Ix = (Math.PI * (D ** 4 - d ** 4)) / 64;
  return { area, Ix, Iy: Ix, Wx: Ix / (D / 2), i: Math.sqrt(Ix / area) };
}

/* ---------------- Conversor de unidades ---------------- */

export const UNIT_GROUPS = [
  {
    id: "forca",
    label: "Força",
    units: [
      { id: "kN", factor: 1 },
      { id: "N", factor: 0.001 },
      { id: "tf", factor: 9.80665 },
      { id: "kgf", factor: 0.00980665 },
    ],
  },
  {
    id: "tensao",
    label: "Tensão",
    units: [
      { id: "MPa", factor: 1 },
      { id: "GPa", factor: 1000 },
      { id: "kN/m²", factor: 0.001 },
      { id: "kgf/cm²", factor: 0.0980665 },
    ],
  },
  {
    id: "momento",
    label: "Momento",
    units: [
      { id: "kN·m", factor: 1 },
      { id: "tf·m", factor: 9.80665 },
      { id: "kgf·m", factor: 0.00980665 },
      { id: "N·m", factor: 0.001 },
    ],
  },
  {
    id: "carga",
    label: "Carga distribuída",
    units: [
      { id: "kN/m", factor: 1 },
      { id: "tf/m", factor: 9.80665 },
      { id: "kgf/m", factor: 0.00980665 },
      { id: "N/mm", factor: 1 },
    ],
  },
  {
    id: "comprimento",
    label: "Comprimento",
    units: [
      { id: "m", factor: 1 },
      { id: "cm", factor: 0.01 },
      { id: "mm", factor: 0.001 },
      { id: "in", factor: 0.0254 },
    ],
  },
  {
    id: "area",
    label: "Área",
    units: [
      { id: "m²", factor: 1 },
      { id: "cm²", factor: 0.0001 },
      { id: "mm²", factor: 0.000001 },
    ],
  },
];

export function convertValue(value, from, to) {
  if (!from || !to) return null;
  return (value * from.factor) / to.factor;
}