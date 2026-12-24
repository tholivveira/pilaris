import GlassButton from "@/components/glass/GlassButton";
import Notice from "@/components/laboratorio/Notice";
import ReportButton from "@/components/laboratorio/ReportButton";
import ResultGrid from "@/components/laboratorio/ResultGrid";
import { fmt } from "@/lib/calculos";

const BASE =
  "Resposta elástica no tempo (método de Newmark), com a massa concentrada nos nós. Vento e sismo são sinais sintéticos com espectros de Davenport e Kanai-Tajimi, não registros reais nem espectros de norma. Cargas majoradas por 1,4. No concreto só a compressão é verificada. Cortante, fadiga e plastificação ficam de fora. Ruptura aqui significa o primeiro ponto que atinge a resistência.";
const REALISTIC =
  "Rigidez do concreto fissurado: 0,4 EI nas vigas e 0,8 EI nos pilares. O efeito P-Delta usa a compressão das cargas permanentes, e as forças para baixo nos nós contam como massa.";
const SIMPLE = "Concreto sem fissuração, sem P-Delta e sem massa nas forças dos nós.";

function verdict(sim, names, resonant) {
  if (sim.staticUtil > 1) {
    return { tone: "warn", text: "A estrutura já passa do limite só com as cargas permanentes. Reforce as seções no editor antes de testar." };
  }
  if (sim.maxUtil > 1) {
    return { tone: "warn", text: `Não resiste: ${names.get(sim.critical.member)} chega a ${fmt(sim.maxUtil * 100, 0)}% da capacidade em ${fmt(sim.critical.t, 2)} s.` };
  }
  if (resonant) {
    return { tone: "warn", text: `Resiste, mas está perto da ressonância: a frequência da carga quase coincide com a da estrutura (${fmt(sim.frequencies[0], 2)} Hz).` };
  }
  return { tone: "info", text: `Resiste: o ponto mais solicitado usa ${fmt(sim.maxUtil * 100, 0)}% da capacidade.` };
}

export default function DynamicResults({ sim, names, load, params, damping, realistic, onApplyLimit }) {
  const hypotheses = `${realistic ? REALISTIC : SIMPLE} ${BASE}`;
  const resonant = load.id === "harmonica" && Math.abs(params.extra / sim.frequencies[0] - 1) < 0.2;
  const note = verdict(sim, names, resonant);
  const limit = sim.capacity === null ? null : sim.capacity * params.amp;
  const items = [
    { label: "Uso máximo", value: fmt(sim.maxUtil * 100, 0), unit: "%" },
    { label: "Uso parado", value: fmt(sim.staticUtil * 100, 0), unit: "%" },
    { label: "Amplificação", value: sim.amplification === null ? "—" : fmt(sim.amplification, 2), unit: "×" },
    { label: "Frequência natural", value: fmt(sim.frequencies[0], 2), unit: "Hz" },
    { label: "Oscilação máx.", value: fmt(sim.peakMm, 2), unit: "mm" },
    { label: "Carga limite", value: limit === null ? "—" : fmt(limit, 2), unit: load.amp.unit },
  ];
  const blocks = [
    {
      heading: "Carga dinâmica",
      rows: [
        ["Tipo", load.label],
        [load.amp.label, `${fmt(params.amp, 2)} ${load.amp.unit}`],
        ...(load.extra ? [[load.extra.label, `${fmt(params.extra, 2)} ${load.extra.unit}`]] : []),
        ["Comportamento", realistic ? "Realista" : "Simplificado"],
        ["Amortecimento", `${fmt(damping, 1)} %`],
      ],
    },
    { heading: "Resultados", rows: items.map(({ label, value, unit }) => [label, `${value} ${unit}`]) },
    { heading: "Conclusão", text: note.text },
    { heading: "Hipóteses", text: hypotheses },
  ];
  const canApply = limit !== null && sim.staticUtil <= 1 && limit >= load.amp.min && limit <= load.amp.max;

  return (
    <div className="space-y-4">
      <h2 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Resistência</h2>
      <Notice tone={note.tone}>{note.text}</Notice>
      <ResultGrid items={items} />
      <p className="text-[12.5px] leading-relaxed text-ink-muted">
        A amplificação compara a oscilação com a da mesma carga aplicada devagar. A carga limite é a que leva o primeiro ponto a 100% da capacidade.
      </p>
      <div className="flex flex-wrap gap-2">
        {canApply ? (
          <GlassButton size="sm" onClick={() => onApplyLimit(Number(limit.toFixed(3)))}>
            Aplicar a carga limite
          </GlassButton>
        ) : null}
        <ReportButton
          title="Cargas dinâmicas"
          subtitle={load.label}
          blocks={blocks}
          note="Relatório de estudo: os valores não substituem o projeto assinado por engenheiro responsável."
          filename="pilaris-dinamica"
        />
      </div>
      <p className="text-[12px] leading-relaxed text-ink-muted">{hypotheses}</p>
    </div>
  );
}