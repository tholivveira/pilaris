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
  },
  {
    id: "viga",
    label: "Viga",
    fields: [
      { key: "b", label: "Base b", unit: "cm", initial: "20" },
      { key: "h", label: "Altura h", unit: "cm", initial: "50" },
      { key: "L", label: "Vão", unit: "m", initial: "6" },
    ],
  },
  {
    id: "laje",
    label: "Laje",
    fields: [
      { key: "lx", label: "Vão Lx", unit: "m", initial: "4" },
      { key: "ly", label: "Vão Ly", unit: "m", initial: "5" },
      { key: "h", label: "Espessura", unit: "cm", initial: "12" },
    ],
  },
];

export function defaultsFor(id) {
  const spec = ELEMENTS_3D.find((item) => item.id === id) ?? ELEMENTS_3D[0];
  return Object.fromEntries(spec.fields.map((field) => [field.key, field.initial]));
}

/** Dimensões em metros: x = largura, y = altura, z = profundidade. */
export function sizeOf(id, values) {
  if (id === "viga") {
    return { x: safe(values.b / 100, 0.2), y: safe(values.h / 100, 0.5), z: safe(values.L, 6) };
  }
  if (id === "laje") {
    return { x: safe(values.lx, 4), y: safe(values.h / 100, 0.12), z: safe(values.ly, 5) };
  }
  return { x: safe(values.b / 100, 0.2), y: safe(values.L, 3), z: safe(values.h / 100, 0.3) };
}

export function metricsOf(size) {
  const volume = size.x * size.y * size.z;
  return { volume, weight: volume * 25 };
}