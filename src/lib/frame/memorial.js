// Memorial de cálculo da estrutura do editor.
import { fmt } from "../calculos.js";
import { frameFigure } from "../pdf/frame-figure.js";
import { memberFigure } from "../pdf/member-figure.js";
import { STATIC_HYPOTHESES, STUDY_NOTE } from "./hypotheses.js";
import { MATERIALS, SAFETY, sectionLabel } from "./materials.js";
import { equilibriumRows, responseBlock, serviceChecks } from "./memorial-checks.js";
import { memberNames } from "./model.js";
import { loadResponse, microstrain } from "./response.js";
import { analyze } from "./static.js";

const SUPPORTS = { fixed: "Engaste", pinned: "Apoio fixo", roller: "Apoio móvel" };
const point = (node) => `(${fmt(node.x, 2)}; ${fmt(node.y, 2)})`;
const signed = (value, digits) => `${value < 0 ? "-" : "+"} ${fmt(Math.abs(value), digits)}`;

export const status = (item) => {
  if (item.util > 1) return item.buckling > item.strength ? "Não atende: flambagem" : "Não atende: tensão";
  return item.cracks ? "Atende à compressão; tração exige armadura" : "Atende";
};

export const fileSlug = (name) =>
  name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "estrutura";

function checks(item) {
  const { props, L } = item;
  const worst = item.samples.reduce((best, sample) => (sample.util > best.util ? sample : best));
  const axial = worst.N / props.A / 1000;
  const bending = worst.M / props.W / 1000;
  const compression = Math.max(0, ...item.samples.map((sample) => -sample.N));
  const euler = (Math.PI ** 2 * props.E * props.I) / L ** 2;
  const governing = props.crack ? Math.max(0, -worst.top, -worst.bottom) : Math.max(Math.abs(worst.top), Math.abs(worst.bottom));
  return [
    [`Seção crítica em x = ${fmt(worst.pos, 2)} m`, `N = ${fmt(worst.N, 2)} kN e M = ${fmt(worst.M, 2)} kN·m`],
    ["Tensão superior: N/A - M/W", `${fmt(axial, 2)} ${signed(-bending, 2)} = ${fmt(worst.top, 2)} MPa`],
    ["Tensão inferior: N/A + M/W", `${fmt(axial, 2)} ${signed(bending, 2)} = ${fmt(worst.bottom, 2)} MPa`],
    ["Resistência: 1,4 × tensão / limite", `1,4 × ${fmt(governing, 2)} / ${fmt(props.limit, 1)} = ${fmt(item.strength * 100, 1)}%`],
    ["Flambagem: 1,4 × Nc / (π² E I / L²)", `1,4 × ${fmt(compression, 2)} / ${fmt(euler, 0)} = ${fmt(item.buckling * 100, 1)}%`],
    ["Situação", status(item)],
  ];
}

function memberSheet(item, member, name) {
  const quarter = (item.samples.length - 1) / 4;
  return {
    keep: 165,
    heading: `${name}: ${MATERIALS[member.material].label}, ${sectionLabel(member)}`,
    figure: { ...memberFigure({ item, member }), caption: "Nos gráficos, o eixo horizontal vai do nó inicial ao final. Tensão superior em preto e inferior em laranja." },
    table: {
      head: ["x (m)", "N (kN)", "V (kN)", "M (kN·m)", "Tensão sup. (MPa)", "Tensão inf. (MPa)", "Def. sup. (10^-6)", "Def. inf. (10^-6)", "Desloc. (mm)"],
      widths: [0.8, 1, 1, 1.1, 1.2, 1.2, 1.2, 1.2, 1.1],
      rows: [0, 1, 2, 3, 4].map((k) => {
        const s = item.samples[k * quarter];
        return [
          fmt(s.pos, 2), fmt(s.N, 1), fmt(s.V, 1), fmt(s.M, 1), fmt(s.top, 2), fmt(s.bottom, 2),
          fmt(microstrain(s.top, item.props), 0), fmt(microstrain(s.bottom, item.props), 0), fmt(Math.hypot(s.dx, s.dy) * 1000, 2),
        ];
      }),
    },
    rows: checks(item),
  };
}

export function buildMemorial(model) {
  const result = analyze(model);
  if (!result.ok) throw new Error(result.reason);
  const names = memberNames(model);
  const nodes = new Map(model.nodes.map((node) => [node.id, node]));
  const byId = new Map(model.members.map((member) => [member.id, member]));
  const { members, reactions, critical } = result;
  const loaded = model.nodes.filter((node) => node.fx || node.fy);
  const materials = [...new Set(model.members.map((member) => member.material))].map((id) => MATERIALS[id]);
  const maxStress = Math.max(...members.map((item) => item.maxStress));
  const figure = (mode, caption) => ({ ...frameFigure({ model, names, members, mode }), caption });
  const isColumn = (item) => names.get(item.id).startsWith("P");
  const beams = members.filter((item) => !isColumn(item));
  const columns = members.filter(isColumn);
  const ordered = [...beams, ...columns];
  const response = loadResponse(model);
  const { limit } = response.first;
  const service = serviceChecks(model, beams, columns, names);
  const attends = critical.util <= 1;
  const conclusion = [
    attends
      ? `A tensão e a flambagem ficam dentro dos limites deste modelo. A barra mais solicitada é ${names.get(critical.id)}, com ${fmt(critical.util * 100, 0)}% da capacidade.`
      : `${members.filter((item) => item.util > 1).map((item) => names.get(item.id)).join(", ")} ultrapassa a capacidade por tensão ou flambagem. Aumente a seção ou reduza a carga.`,
    service.ok ? "Flechas e esbeltez também atendem." : "Há flecha ou esbeltez acima do limite: veja os quadros de serviço.",
    members.some((item) => item.cracks) ? "Há concreto tracionado acima da resistência à tração: a armadura precisa ser dimensionada à parte." : "",
  ].join(" ");

  const blocks = [
    {
      numbered: true,
      heading: "Conclusão",
      text: conclusion,
      kpis: [
        { label: "Situação", value: attends && service.ok ? "Atende" : "Não atende" },
        {
          label: "Carga limite",
          value: response.applied && limit ? fmt(limit.factor * 100, 0) : "-",
          unit: response.applied && limit ? `% em ${names.get(response.first.id)}` : "",
        },
        { label: "Vigas e pilares", value: `${beams.length} e ${columns.length}` },
        { label: "Maior uso", value: fmt(critical.util * 100, 0), unit: `% em ${names.get(critical.id)}` },
        { label: "Tensão máxima", value: fmt(maxStress, 2), unit: "MPa" },
        { label: "Deslocamento máximo", value: fmt(result.maxDisp * 1000, 2), unit: "mm" },
      ],
    },
    { numbered: true, heading: "Desenho da estrutura", figure: figure("geometria", "Cotas em metros, de eixo a eixo. V identifica vigas e barras inclinadas; P, pilares.") },
    {
      numbered: true,
      heading: "Materiais",
      table: {
        head: ["Material", "E (GPa)", "Peso (kN/m³)", "Resistência de cálculo (MPa)", "Tração que fissura (MPa)"],
        rows: materials.map((item) => [item.label, fmt(item.E, 0), fmt(item.weight, 1), fmt(item.limit, 1), item.crack ? fmt(item.crack, 1) : "-"]),
      },
    },
    {
      numbered: true,
      heading: "Geometria e seções",
      table: {
        head: ["Barra", "Nó inicial (m)", "Nó final (m)", "L (m)", "Seção", "A (cm²)", "I (cm^4)", "W (cm³)"],
        widths: [0.7, 1.4, 1.4, 0.8, 1.5, 0.9, 1.1, 0.9],
        rows: members.map((item) => {
          const member = byId.get(item.id);
          return [
            names.get(item.id), point(nodes.get(member.a)), point(nodes.get(member.b)), fmt(item.L, 2), sectionLabel(member),
            fmt(item.props.A * 1e4, 1), fmt(item.props.I * 1e8, 0), fmt(item.props.W * 1e6, 0),
          ];
        }),
      },
    },
    {
      numbered: true,
      heading: "Ações",
      text: `Peso próprio ${model.selfWeight ? "incluído" : "não incluído"}. Coeficiente de majoração nas verificações: ${fmt(SAFETY, 1)}. Os esforços e as tensões das tabelas são característicos, sem majoração.`,
      table: {
        head: ["Barra", "Carga distribuída (kN/m)", "Peso próprio (kN/m)"],
        rows: members.map((item) => [names.get(item.id), fmt(byId.get(item.id).q, 2), fmt(model.selfWeight ? item.props.weight : 0, 2)]),
      },
    },
    ...(loaded.length
      ? [{
          heading: "Forças nos nós",
          table: {
            head: ["Nó (m)", "Horizontal, para a direita (kN)", "Vertical, para baixo (kN)"],
            rows: loaded.map((node) => [point(node), fmt(node.fx, 2), fmt(node.fy, 2)]),
          },
        }]
      : []),
    {
      numbered: true,
      heading: "Reações de apoio e equilíbrio",
      rows: equilibriumRows(model, members, reactions),
      table: {
        head: ["Apoio (m)", "Tipo", "Horizontal (kN)", "Vertical (kN)", "Momento (kN·m)"],
        align: ["left", "left"],
        rows: [
          ...reactions.map((item) => [point(item), SUPPORTS[item.support], fmt(item.rx, 2), fmt(item.ry, 2), fmt(item.m, 2)]),
          ["Soma", "", fmt(reactions.reduce((sum, item) => sum + item.rx, 0), 2), fmt(reactions.reduce((sum, item) => sum + item.ry, 0), 2), "-"],
        ],
      },
    },
    { numbered: true, heading: "Tensões", figure: figure("tensoes", "Laranja: tração. Cinza-escuro: compressão. Vermelho: acima da resistência. Quanto mais forte a cor, maior a tensão.") },
    { numbered: true, heading: "Deformada", figure: figure("deformada", "Tracejado: posição original.") },
    { numbered: true, heading: "Momento fletor (kN·m)", figure: figure("M", "Desenhado do lado tracionado da barra.") },
    { numbered: true, heading: "Esforço cortante (kN)", figure: figure("V") },
    { numbered: true, heading: "Esforço normal (kN)", figure: figure("N", "Valores negativos são compressão.") },
    {
      numbered: true,
      heading: "Quadro de resistência",
      table: {
        head: ["Barra", "M máx. (kN·m)", "V máx. (kN)", "N máx. (kN)", "Tensão (MPa)", "Desloc. (mm)", "Uso (%)", "Situação"],
        widths: [0.7, 1, 0.9, 0.9, 1, 0.9, 0.7, 2.2],
        align: ["left", "right", "right", "right", "right", "right", "right", "left"],
        rows: members.map((item) => [
          names.get(item.id), fmt(item.maxM, 1), fmt(item.maxV, 1), fmt(item.maxN, 1), fmt(item.maxStress, 2),
          fmt(item.maxDisp * 1000, 2), fmt(item.util * 100, 0), status(item),
        ]),
      },
    },
    ...service.blocks,
    ...(response.applied ? [responseBlock(response, names)] : []),
    {
      newPage: true,
      numbered: true,
      heading: "Fichas das vigas e dos pilares",
      text: "Cada ficha traz o desenho da peça, a seção, os diagramas, as tensões e deformações em cinco pontos e as contas da seção mais solicitada. A deformação específica é a tensão dividida pelo módulo de elasticidade. Nos pilares, a fibra superior fica à esquerda quando a peça foi desenhada de baixo para cima.",
    },
    ...ordered.map((item) => memberSheet(item, byId.get(item.id), names.get(item.id))),
    { numbered: true, heading: "Hipóteses e limitações", text: STATIC_HYPOTHESES },
  ];
  let section = 0;
  const numbered = blocks.map((block) => {
    if (!block.numbered) return block;
    section += 1;
    return { ...block, heading: `${section}. ${block.heading}` };
  });

  const name = model.name?.trim();
  return {
    title: "Memorial de cálculo",
    subtitle: name || "Estrutura do editor",
    blocks: numbered,
    note: STUDY_NOTE,
    filename: `pilaris-memorial-${fileSlug(name ?? "")}`,
    meta: "Editor de estruturas",
  };
}