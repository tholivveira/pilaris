import { useMemo, useState } from "react";
import GlassCard from "@/components/glass/GlassCard";
import Segmented from "@/components/laboratorio/Segmented";
import MonthlyTracksChart from "@/components/perfil/MonthlyTracksChart";
import { buildEvolution } from "@/lib/evolution";

const PERIODS = [
  { id: 3, label: "3 meses" },
  { id: 6, label: "6 meses" },
  { id: 12, label: "12 meses" },
];
const METRICS = [
  { id: "lessons", label: "Aulas" },
  { id: "minutes", label: "Tempo" },
];

function PaceList({ pace }) {
  const top = pace[0].gain || 1;
  return (
    <ol className="mt-4 space-y-3.5">
      {pace.map(({ id, title, gain, lessons, total }, i) => (
        <li key={id}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-[13px] font-semibold text-ink">{title}</span>
            <span className="num shrink-0 text-[13px] font-semibold text-ink">+{gain}%</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ink/10">
            <div className={`h-full rounded-full ${i === 0 ? "bg-brand2" : "bg-ink"}`} style={{ width: `${(gain / top) * 100}%` }} />
          </div>
          <p className="mt-1 text-[11.5px] text-ink-muted">
            {lessons} de {total} aulas concluídas no período
          </p>
        </li>
      ))}
    </ol>
  );
}

/** Evolução mensal por trilha e as áreas que mais avançaram. */
export default function EvolutionPanel({ stats }) {
  const [months, setMonths] = useState(6);
  const [metric, setMetric] = useState("lessons");
  const { rows, series, pace } = useMemo(() => buildEvolution(stats, months, metric), [stats, months, metric]);

  return (
    <GlassCard radius="lg" className="p-5 sm:p-7">
      <h2 className="font-heading text-[18px] font-extrabold tracking-[-0.02em] text-ink">Evolução por área</h2>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">
        Compare mês a mês as trilhas em que você mais estudou.
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Segmented options={PERIODS} value={months} onChange={setMonths} />
        <Segmented options={METRICS} value={metric} onChange={setMetric} />
      </div>
      {series.length ? (
        <div className="mt-5">
          <MonthlyTracksChart rows={rows} series={series} metric={metric} />
        </div>
      ) : (
        <p className="mt-5 rounded-[16px] border border-dashed border-ink/15 px-6 py-12 text-center text-[12.5px] text-ink-muted">
          Nenhuma atividade neste período. Conclua uma aula para ver sua evolução aqui.
        </p>
      )}
      {pace.length ? (
        <div className="mt-7 border-t border-ink/10 pt-5">
          <h3 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Onde você avança mais rápido</h3>
          <p className="mt-1 text-[12.5px] text-ink-muted">
            {pace[0].title} lidera: a barra mostra quanto da trilha foi concluído no período.
          </p>
          <PaceList pace={pace} />
        </div>
      ) : null}
    </GlassCard>
  );
}