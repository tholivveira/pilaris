// Formulário de consulta do Laboratório.

export const FORMULA_GROUPS = [
  {
    id: "vigas",
    title: "Vigas e esforços",
    items: [
      { label: "Reações — biapoiada, carga distribuída", expression: "Ra = Rb = q·L / 2" },
      { label: "Momento máximo — carga distribuída", expression: "M = q·L² / 8" },
      { label: "Momento máximo — carga no meio", expression: "M = P·L / 4" },
      { label: "Momento máximo — carga em a", expression: "M = P·a·b / L" },
      { label: "Momento no engaste — balanço", expression: "M = P·L" },
      { label: "Cortante máximo — carga distribuída", expression: "V = q·L / 2" },
    ],
  },
  {
    id: "deformacoes",
    title: "Deformações",
    items: [
      { label: "Flecha — biapoiada, carga distribuída", expression: "δ = 5·q·L⁴ / (384·E·I)" },
      { label: "Flecha — biapoiada, carga no meio", expression: "δ = P·L³ / (48·E·I)" },
      { label: "Flecha — biapoiada, carga em a", expression: "δ = P·a²·b² / (3·E·I·L)" },
      { label: "Flecha — balanço com carga na ponta", expression: "δ = P·L³ / (3·E·I)" },
      { label: "Flecha — balanço com carga distribuída", expression: "δ = q·L⁴ / (8·E·I)" },
    ],
  },
  {
    id: "tensoes",
    title: "Tensões",
    items: [
      { label: "Tensão normal", expression: "σ = N / A" },
      { label: "Tensão de flexão", expression: "σ = M / W" },
      { label: "Lei de Hooke", expression: "σ = E · ε" },
      { label: "Tensão de cisalhamento média", expression: "τ = V / A" },
    ],
  },
  {
    id: "secoes",
    title: "Propriedades de seção",
    items: [
      { label: "Área — retangular", expression: "A = b · h" },
      { label: "Inércia — retangular", expression: "I = b·h³ / 12" },
      { label: "Módulo resistente — retangular", expression: "W = b·h² / 6" },
      { label: "Raio de giração", expression: "i = √(I / A)" },
      { label: "Inércia — circular", expression: "I = π·d⁴ / 64" },
      { label: "Área — tubular", expression: "A = π·(D² − d²) / 4" },
    ],
  },
  {
    id: "concreto",
    title: "Concreto armado (NBR 6118)",
    items: [
      { label: "Carga normal de cálculo", expression: "Nd = γf · Nk", note: "γf = 1,4" },
      { label: "Resistência de cálculo do concreto", expression: "fcd = fck / γc", note: "γc = 1,4" },
      { label: "Resistência de cálculo do aço", expression: "fyd = fyk / γs", note: "γs = 1,15" },
      {
        label: "Armadura necessária — compressão centrada",
        expression: "As = (Nd − 0,85·fcd·Ac) / fyd",
      },
      {
        label: "Armadura mínima de pilar",
        expression: "As,min = 0,15·Nd / fyd ≥ 0,4%·Ac",
      },
      { label: "Armadura máxima de pilar", expression: "As,max = 8%·Ac" },
      { label: "Dimensão mínima de pilar", expression: "b ≥ 19 cm" },
    ],
  },
  {
    id: "equivalencias",
    title: "Equivalências rápidas",
    items: [
      { label: "Força", expression: "1 tf = 9,81 kN" },
      { label: "Força", expression: "1 kgf = 0,00981 kN" },
      { label: "Tensão", expression: "1 MPa = 0,1 kN/cm²" },
      { label: "Tensão", expression: "1 kgf/cm² ≈ 0,098 MPa" },
      { label: "Momento", expression: "1 kN·m = 100 kN·cm" },
      { label: "Peso específico do concreto armado", expression: "γ = 25 kN/m³" },
    ],
  },
];