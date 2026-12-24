import { EXTRA_ELEMENTS } from "@/lib/elements-extra";

// Elementos estruturais disponíveis na prévia 3D do Laboratório.
const safe = (value, fallback) => (Number.isFinite(value) && value > 0 ? value : fallback);

export const ELEMENTS_3D = [
  {
    id: "pilar",
    label: "Pilar",
    fields: [
      { key: "b", label: "Base b", unit: "cm", initial: "20" },
      { key: "h", label: "Profundidade h", unit: "cm", initial: "30" },
      { key: "L", label: "Altura", unit: "m", initial: "3" },
    ],
    load: { key: "Nk", label: "Carga N", unit: "kN", initial: "500", hint: "Compressão centrada" },
  },
  {
    id: "viga",
    label: "Viga",
    fields: [
      { key: "b", label: "Base b", unit: "cm", initial: "20" },
      { key: "h", label: "Altura h", unit: "cm", initial: "50" },
      { key: "L", label: "Vão", unit: "m", initial: "6" },
    ],
    load: { key: "q", label: "Carga q", unit: "kN/m", initial: "20", hint: "Distribuída no vão" },
  },
  {
    id: "laje",
    label: "Laje",
    fields: [
      { key: "lx", label: "Vão Lx", unit: "m", initial: "4" },
      { key: "ly", label: "Vão Ly", unit: "m", initial: "5" },
      { key: "h", label: "Espessura", unit: "cm", initial: "12" },
    ],
    load: { key: "q", label: "Sobrecarga q", unit: "kN/m²", initial: "3", hint: "Carga por m²" },
  },
  ...Object.entries(EXTRA_ELEMENTS).map(([id, { label, fields, load }]) => ({ id, label, fields, load })),
];

export const ELEMENT_MODES = [
  { id: "concreto", label: "Concreto" },
  { id: "corte", label: "Em corte" },
  { id: "armadura", label: "Armadura" },
];

export const ELEMENT_VIEWS = [
  { id: "perspectiva", label: "3D", yaw: -0.95, pitch: 0.3 },
  { id: "frente", label: "Frente", yaw: 0, pitch: 0 },
  { id: "lateral", label: "Lateral", yaw: -Math.PI / 2, pitch: 0 },
  { id: "topo", label: "Topo", yaw: 0, pitch: Math.PI / 2 },
];

export function defaultsFor(id) {
  const spec = ELEMENTS_3D.find((item) => item.id === id) ?? ELEMENTS_3D[0];
  const base = Object.fromEntries(spec.fields.map((field) => [field.key, field.initial]));
  return { ...base, [spec.load.key]: spec.load.initial };
}

/** Dimensões em metros: x = largura, y = altura, z = profundidade. */
export function sizeOf(id, values) {
  if (EXTRA_ELEMENTS[id]) return EXTRA_ELEMENTS[id].size(values);
  if (id === "viga") {
    return { x: safe(values.b / 100, 0.2), y: safe(values.h / 100, 0.5), z: safe(values.L, 6) };
  }
  if (id === "laje") {
    return { x: safe(values.lx, 4), y: safe(values.h / 100, 0.12), z: safe(values.ly, 5) };
  }
  return { x: safe(values.b / 100, 0.2), y: safe(values.L, 3), z: safe(values.h / 100, 0.3) };
}

/**
 * Resultados do elemento. Carga em kN, kN/m ou kN/m² conforme o tipo.
 * σ em MPa; momentos em kN·m.
 */
export function resultsOf(id, size, load) {
  if (EXTRA_ELEMENTS[id]) return EXTRA_ELEMENTS[id].read(size, load);
  const volume = size.x * size.y * size.z;
  const weight = volume * 25;

  if (id === "viga") {
    const L = size.z;
    const moment = (load * L * L) / 8;
    const modulus = ((size.x * 100) * (size.y * 100) ** 2) / 6;
    return {
      volume,
      weight,
      moment,
      shear: (load * L) / 2,
      stress: modulus > 0 ? (moment * 1000) / modulus : 0,
    };
  }

  if (id === "laje") {
    const area = size.x * size.z;
    return {
      volume,
      weight,
      area,
      total: load * area + weight,
      perArea: area > 0 ? load + weight / area : 0,
    };
  }

  const area = size.x * size.z;
  return { volume, weight, stress: area > 0 ? load / (area * 1000) : 0 };
}