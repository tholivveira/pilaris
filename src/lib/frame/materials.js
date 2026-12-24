// Materiais e seções do editor de estruturas. Valores típicos, para estudo.
export const SAFETY = 1.4;

// E em GPa, peso em kN/m³, resistências de cálculo em MPa.
export const MATERIALS = {
  concreto: { label: "Concreto C25", short: "Concreto", E: 24, weight: 25, limit: 17.9, crack: 2.6 },
  aco: { label: "Aço ASTM A36", short: "Aço", E: 200, weight: 78.5, limit: 227 },
  madeira: { label: "Madeira D40", short: "Madeira", E: 13, weight: 7.5, limit: 16 },
};

// Perfis laminados: altura e mesa em cm, A em cm², I em cm⁴, W em cm³.
export const PROFILES = {
  W200: { label: "W200 × 26,6", h: 20.7, b: 13.3, A: 34.2, I: 2611, W: 252.3 },
  W250: { label: "W250 × 32,7", h: 25.8, b: 14.6, A: 42.1, I: 4937, W: 382.7 },
  W310: { label: "W310 × 38,7", h: 31, b: 16.5, A: 49.7, I: 8581, W: 553.6 },
  W360: { label: "W360 × 44", h: 35.2, b: 17.1, A: 57.7, I: 12258, W: 696.5 },
  W410: { label: "W410 × 60", h: 40.7, b: 17.8, A: 76.2, I: 21707, W: 1066.7 },
};

export const DEFAULT_SECTION = { material: "concreto", bw: 20, h: 40, profile: "W310" };

/** Propriedades em kN e m. */
export function memberProps(member) {
  const material = MATERIALS[member.material];
  const base = { E: material.E * 1e6, limit: material.limit, crack: material.crack ?? null };

  if (member.material === "aco") {
    const { h, A, I, W } = PROFILES[member.profile];
    return { ...base, h: h / 100, A: A * 1e-4, I: I * 1e-8, W: W * 1e-6, weight: material.weight * A * 1e-4 };
  }

  const b = member.bw / 100;
  const h = member.h / 100;
  return { ...base, h, A: b * h, I: (b * h ** 3) / 12, W: (b * h * h) / 6, weight: material.weight * b * h };
}

export const sectionLabel = (member) =>
  member.material === "aco" ? PROFILES[member.profile].label : `${member.bw} × ${member.h} cm`;

/** Tensões nas fibras em MPa (tração positiva). N em kN, M em kN·m. */
export function fiberStress(props, N, M) {
  const axial = N / props.A / 1000;
  const bending = M / props.W / 1000;
  return { top: axial - bending, bottom: axial + bending };
}

/**
 * Aproveitamento da resistência. No concreto só a compressão conta:
 * a tração é atribuída à armadura, que este modelo não dimensiona.
 */
export function utilization(props, { top, bottom }) {
  const demand = props.crack
    ? Math.max(0, -top, -bottom)
    : Math.max(Math.abs(top), Math.abs(bottom));
  return (SAFETY * demand) / props.limit;
}