// Simulação de carregamento — curvas de momento, cortante e linha elástica.
const SAMPLES = 40;

export const SIM_SYSTEMS = [
  { id: "biapoiada", label: "Biapoiada" },
  { id: "balanco", label: "Balanço" },
];

export const SIM_LOADS = [
  { id: "distribuida", label: "Distribuída" },
  { id: "pontual", label: "Pontual" },
];

export function simulate({ system, load, L, q, P, b, h, E }) {
  const inertia = ((b * h ** 3) / 12) * 1e-8;
  const EI = E * 1e6 * inertia;
  const value = load === "distribuida" ? q : P;
  if (!(L > 0) || !(inertia > 0) || !(EI > 0) || !(value > 0)) return null;

  const shape = (x) => {
    if (system === "balanco") {
      if (load === "distribuida") {
        return {
          m: (-q * (L - x) ** 2) / 2,
          v: q * (L - x),
          d: -(q * x * x * (6 * L * L - 4 * L * x + x * x)) / (24 * EI),
        };
      }
      return { m: -P * (L - x), v: P, d: -(P * x * x * (3 * L - x)) / (6 * EI) };
    }

    if (load === "distribuida") {
      return {
        m: (q * x * (L - x)) / 2,
        v: q * (L / 2 - x),
        d: -(q * x * (L ** 3 - 2 * L * x ** 2 + x ** 3)) / (24 * EI),
      };
    }

    const half = L / 2;
    const local = x <= half ? x : L - x;
    return {
      m: (P * local) / 2,
      v: x < half ? P / 2 : -P / 2,
      d: -(P * local * (3 * L * L - 4 * local * local)) / (48 * EI),
    };
  };

  const points = [];
  for (let index = 0; index <= SAMPLES; index += 1) {
    const x = (L * index) / SAMPLES;
    points.push({ x, ...shape(x) });
  }

  const Mmax = Math.max(...points.map((point) => Math.abs(point.m)));
  const Vmax = Math.max(...points.map((point) => Math.abs(point.v)));
  const deltaMm = Math.max(...points.map((point) => Math.abs(point.d))) * 1000;

  const support =
    system === "balanco"
      ? [
          { label: "R engaste", value: load === "distribuida" ? value * L : value, unit: "kN" },
          { label: "M engaste", value: Mmax, unit: "kN·m" },
        ]
      : [
          { label: "Ra", value: load === "distribuida" ? (value * L) / 2 : value / 2, unit: "kN" },
          { label: "Rb", value: load === "distribuida" ? (value * L) / 2 : value / 2, unit: "kN" },
        ];

  return { points, Mmax, Vmax, deltaMm, support, limitMm: (L * 1000) / 250 };
}