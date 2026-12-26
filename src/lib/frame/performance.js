// Relatório de desempenho: cargas permanentes e todas as simulações dinâmicas da estrutura.
import { fmt } from "../calculos.js";
import { frameFigure } from "../pdf/frame-figure.js";
import { timeFigure } from "../pdf/time-figure.js";
import { frameSamples, simulateDynamics } from "./dynamics.js";
import { DYNAMIC_LOADS, targetMember } from "./excitation.js";
import { STATIC_HYPOTHESES, STUDY_NOTE, dynamicHypotheses } from "./hypotheses.js";
import { fileSlug, status } from "./memorial.js";
import { memberNames } from "./model.js";
import { numberSections } from "./sections.js";
import { analyze } from "./static.js";

export const DEFAULT_LOADS = Object.fromEntries(
  DYNAMIC_LOADS.map(({ id, amp, extra }) => [id, { amp: amp.value, extra: extra?.value }]),
);

const pause = () => new Promise((resolve) => setTimeout(resolve, 0));
const settings = (load, { amp, extra }) =>
  [`${load.amp.label} ${fmt(amp, 2)} ${load.amp.unit}`, load.extra && `${load.extra.label.toLowerCase()} ${fmt(extra, 2)} ${load.extra.unit}`]
    .filter(Boolean)
    .join(", ");

/** Maiores valores de cada barra em todos os instantes gravados. */
function envelope(sim) {
  const peaks = new Map();
  sim.frames.forEach((_, k) => {
    frameSamples(sim, k).forEach(({ id, samples }) => {
      const best = peaks.get(id) ?? { M: 0, N: 0, tension: 0, compression: 0, disp: 0, util: 0 };
      samples.forEach((s) => {
        best.M = Math.max(best.M, Math.abs(s.M));
        best.N = Math.max(best.N, Math.abs(s.N));
        best.tension = Math.max(best.tension, s.top, s.bottom);
        best.compression = Math.max(best.compression, -s.top, -s.bottom);
        best.disp = Math.max(best.disp, Math.hypot(s.dx, s.dy));
        best.util = Math.max(best.util, s.util);
      });
      peaks.set(id, best);
    });
  });
  return [...peaks];
}

function simulationBlocks({ load, params, sim }, { model, names, props }) {
  const title = `Simulação: ${load.label.toLowerCase()}`;
  if (!sim.ok) return [{ numbered: true, heading: title, text: `${settings(load, params)}. Simulação não realizada: ${sim.reason}` }];

  const instant = sim.critical?.t ?? 0;
  const frame = Math.min(sim.frames.length - 1, Math.round((instant / sim.duration) * (sim.frames.length - 1)));
  const members = frameSamples(sim, frame).map((item) => ({ ...item, props: props.get(item.id) }));
  const at = `Situação em ${fmt(instant, 2)} s, o instante mais desfavorável.`;
  return [
    {
      newPage: true,
      numbered: true,
      heading: title,
      kpis: [
        { label: "Uso máximo", value: fmt(sim.maxUtil * 100, 0), unit: "%" },
        { label: "Barra crítica", value: sim.critical ? names.get(sim.critical.member) : "-", unit: sim.critical ? `em ${fmt(instant, 2)} s` : "" },
        { label: "Carga limite", value: sim.capacity === null ? "-" : fmt(sim.capacity * params.amp, 2), unit: load.amp.unit },
        { label: "Oscilação máxima", value: fmt(sim.peakMm, 2), unit: "mm" },
        { label: "Amplificação", value: sim.amplification === null ? "-" : fmt(sim.amplification, 2), unit: "×" },
        { label: "Deslocamento total", value: fmt(sim.maxDisp * 1000, 2), unit: "mm" },
      ],
      text: `${settings(load, params)}. Duração simulada: ${fmt(sim.duration, 2)} s. ${sim.maxUtil > 1 ? "A estrutura não resiste a esta carga." : "A estrutura resiste a esta carga."}`,
    },
    { figure: timeFigure({ history: sim.history, field: "d", title: sim.monitor.lateral ? "Oscilação lateral" : "Oscilação vertical", unit: "mm", digits: 2 }) },
    { figure: timeFigure({ history: sim.history, field: "util", factor: 100, title: "Uso da capacidade", unit: "%", digits: 0, limit: 100 }) },
    { heading: "Tensões no instante crítico", figure: { ...frameFigure({ model, names, members, mode: "tensoes", height: 66 }), caption: at } },
    { heading: "Deformada no instante crítico", figure: { ...frameFigure({ model, names, members, mode: "deformada", height: 66 }), caption: at } },
    {
      heading: "Máximos por barra durante a simulação",
      table: {
        head: ["Barra", "M (kN·m)", "N (kN)", "Tração (MPa)", "Compressão (MPa)", "Desloc. (mm)", "Uso (%)"],
        rows: envelope(sim).map(([id, best]) => [
          names.get(id), fmt(best.M, 1), fmt(best.N, 1), fmt(best.tension, 2), fmt(best.compression, 2), fmt(best.disp * 1000, 2), fmt(best.util * 100, 0),
        ]),
      },
    },
  ];
}

/** Roda todas as cargas dinâmicas e monta as seções usadas nos relatórios. */
export async function dynamicSections(model, { values = DEFAULT_LOADS, damping = 5, realistic = true, target = null } = {}) {
  const result = analyze(model);
  if (!result.ok) throw new Error(result.reason);
  const names = memberNames(model);
  const props = new Map(result.members.map((item) => [item.id, item.props]));

  const runs = [];
  for (const load of DYNAMIC_LOADS) {
    const params = values[load.id];
    runs.push({ load, params, sim: simulateDynamics(model, { type: load.id, ...params, target: targetMember(model, target), damping, realistic }) });
    await pause();
  }

  const done = runs.filter(({ sim }) => sim.ok);
  const failed = done.filter(({ sim }) => sim.maxUtil > 1);
  const worst = done.reduce((best, run) => (!best || run.sim.maxUtil > best.sim.maxUtil ? run : best), null);
  const frequencies = done[0]?.sim.frequencies ?? [];
  const verdict = [
    done.length
      ? failed.length
        ? `A estrutura não resiste a: ${failed.map(({ load }) => load.label.toLowerCase()).join(", ")}.`
        : `Resiste às ${done.length} cargas dinâmicas simuladas.`
      : "Nenhuma carga dinâmica pôde ser simulada.",
    worst && `A mais severa é ${worst.load.label.toLowerCase()}, com ${fmt(worst.sim.maxUtil * 100, 0)}% da capacidade.`,
  ].filter(Boolean).join(" ");

  const context = { model, names, props };
  const comparison = {
      numbered: true,
      heading: "Comparação das simulações",
      table: {
        head: ["Carga", "Parâmetros", "Uso (%)", "Barra crítica", "Oscilação (mm)", "Amplif.", "Carga limite", "Resultado"],
        widths: [0.9, 2.3, 0.7, 0.8, 1, 0.8, 1.1, 1.1],
        align: ["left", "left", "right", "left", "right", "right", "right", "left"],
        rows: runs.map(({ load, params, sim }) =>
          sim.ok
            ? [
                load.label, settings(load, params), fmt(sim.maxUtil * 100, 0), sim.critical ? names.get(sim.critical.member) : "-", fmt(sim.peakMm, 2),
                sim.amplification === null ? "-" : fmt(sim.amplification, 2),
                sim.capacity === null ? "-" : `${fmt(sim.capacity * params.amp, 2)} ${load.amp.unit}`,
                sim.maxUtil > 1 ? "Não resiste" : "Resiste",
              ]
            : [load.label, settings(load, params), "-", "-", "-", "-", "-", "Não simulada"],
        ),
      },
      text: `Amortecimento de ${fmt(damping, 1)}%, comportamento ${realistic ? "realista" : "simplificado"}.${frequencies.length ? ` Frequências naturais: ${frequencies.map((hz) => `${fmt(hz, 2)} Hz`).join(", ")}.` : ""}`,
  };

  return {
    verdict,
    resists: !failed.length,
    kpis: [
      { label: "Maior uso dinâmico", value: worst ? fmt(worst.sim.maxUtil * 100, 0) : "-", unit: worst ? "%" : "" },
      { label: "Frequência natural", value: frequencies.length ? fmt(frequencies[0], 2) : "-", unit: frequencies.length ? "Hz" : "" },
    ],
    comparison,
    simulations: runs.flatMap((run) => simulationBlocks(run, context)),
    hypotheses: { heading: "Hipóteses das simulações", text: dynamicHypotheses(realistic) },
  };
}

export async function buildPerformance(model, options) {
  const dynamic = await dynamicSections(model, options);
  const { critical, members } = analyze(model);
  const names = memberNames(model);
  const name = model.name?.trim();
  const permanent =
    critical.util > 1
      ? `Com as cargas permanentes, ${names.get(critical.id)} já passa do limite, com ${fmt(critical.util * 100, 0)}% da capacidade.`
      : `Com as cargas permanentes, a peça mais solicitada é ${names.get(critical.id)}, com ${fmt(critical.util * 100, 0)}% da capacidade.`;

  const blocks = [
    {
      numbered: true,
      heading: "Conclusão",
      kpis: [{ label: "Uso com cargas permanentes", value: fmt(critical.util * 100, 0), unit: "%" }, ...dynamic.kpis],
      text: `${permanent} ${dynamic.verdict}`,
    },
    { numbered: true, heading: "Estrutura avaliada", figure: { ...frameFigure({ model, names, mode: "geometria" }), caption: "Cotas em metros, de eixo a eixo." } },
    dynamic.comparison,
    {
      numbered: true,
      heading: "Desempenho com as cargas permanentes",
      figure: { ...frameFigure({ model, names, members, mode: "tensoes" }), caption: "Laranja: tração. Cinza-escuro: compressão. Vermelho: acima da resistência." },
      table: {
        head: ["Barra", "Tensão (MPa)", "Desloc. (mm)", "Uso por tensão (%)", "Uso por flambagem (%)", "Situação"],
        widths: [0.7, 1, 1, 1.2, 1.3, 2.4],
        align: ["left", "right", "right", "right", "right", "left"],
        rows: members.map((item) => [
          names.get(item.id), fmt(item.maxStress, 2), fmt(item.maxDisp * 1000, 2), fmt(item.strength * 100, 0), fmt(item.buckling * 100, 0), status(item),
        ]),
      },
    },
    ...dynamic.simulations,
    { heading: "Hipóteses das cargas permanentes", text: STATIC_HYPOTHESES },
    dynamic.hypotheses,
  ];

  return {
    title: "Desempenho estrutural",
    subtitle: name || "Estrutura do editor",
    blocks: numberSections(blocks),
    note: STUDY_NOTE,
    filename: `pilaris-desempenho-${fileSlug(name ?? "")}`,
    meta: "Cargas dinâmicas",
  };
}