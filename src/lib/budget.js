// Orçamento de materiais a partir das barras desenhadas no editor.
import { parseNum } from "@/lib/calculos";
import { PROFILES, sectionLabel } from "@/lib/frame/materials";
import { memberNames } from "@/lib/frame/model";

const STORAGE_KEY = "pilaris:prices";

// Valores de partida, só para estudo: o aluno troca pelos da sua região.
export const PRICES = [
  { id: "concreto", label: "Concreto C25 usinado", unit: "R$/m³", value: "520" },
  { id: "armadura", label: "Aço CA-50 (barras)", unit: "R$/kg", value: "8,50" },
  { id: "forma", label: "Fôrma de madeira", unit: "R$/m²", value: "75" },
  { id: "perfil", label: "Perfil de aço laminado", unit: "R$/kg", value: "12" },
  { id: "madeira", label: "Madeira estrutural", unit: "R$/m³", value: "4500" },
];

const UNITS = { concreto: "m³", armadura: "kg", forma: "m²", perfil: "kg", madeira: "m³" };
export const DEFAULT_PRICES = Object.fromEntries(PRICES.map(({ id, value }) => [id, value]));

export function readPrices() {
  try {
    return { ...DEFAULT_PRICES, ...JSON.parse(window.localStorage.getItem(STORAGE_KEY)) };
  } catch {
    return DEFAULT_PRICES;
  }
}

export function savePrices(prices) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prices));
  } catch {
    /* sem armazenamento, os preços valem só nesta visita */
  }
}

/** Quantidades líquidas de uma barra. */
function quantities(member, length, vertical, rates) {
  if (member.material === "aco") return { perfil: PROFILES[member.profile].A * 0.785 * length };
  const b = member.bw / 100;
  const h = member.h / 100;
  const volume = b * h * length;
  if (member.material === "madeira") return { madeira: volume };
  return {
    concreto: volume,
    armadura: volume * (vertical ? rates.column : rates.beam),
    // Viga: fundo e duas laterais. Pilar: quatro faces.
    forma: (vertical ? 2 * (b + h) : b + 2 * h) * length,
  };
}

export function buildBudget(model, { prices, rates, waste, withColumns }) {
  const nodes = new Map(model.nodes.map((node) => [node.id, node]));
  const names = memberNames(model);
  const totals = {};

  const rows = model.members
    .map((member) => ({ member, name: names.get(member.id) }))
    .filter(({ name }) => withColumns || name.startsWith("V"))
    .map(({ member, name }) => {
      const a = nodes.get(member.a);
      const b = nodes.get(member.b);
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      const amounts = quantities(member, length, name.startsWith("P"), rates);
      let cost = 0;
      Object.entries(amounts).forEach(([id, net]) => {
        amounts[id] = net * (1 + waste / 100);
        const value = amounts[id] * parseNum(prices[id]);
        cost += value;
        totals[id] = { amount: (totals[id]?.amount ?? 0) + amounts[id], cost: (totals[id]?.cost ?? 0) + value };
      });
      return { id: member.id, name, section: sectionLabel(member), length, amounts, cost };
    });

  return {
    rows,
    materials: PRICES.filter(({ id }) => totals[id]).map(({ id, label }) => ({ id, label, unit: UNITS[id], ...totals[id] })),
    total: rows.reduce((sum, row) => sum + row.cost, 0),
    length: rows.reduce((sum, row) => sum + row.length, 0),
  };
}

export const money = (value) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });