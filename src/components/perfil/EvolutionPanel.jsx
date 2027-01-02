import { useMemo, useState } from "react";
import { TrendingUp } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import Segmented from "@/components/laboratorio/Segmented";
import MonthlyTracksChart, { COLORS } from "@/components/perfil/MonthlyTracksChart";
import PaceList from "@/components/perfil/PaceList";
import { MAX_SERIES, buildEvolution } from "@/lib/evolution";
import { cn } from "@/lib/utils";

const PERIODS = [
  { id: 3, label: "3 meses" },
  { id: 6, label: "6 meses" },
  { id: 12, label: "12 meses" },
];
const METRICS = [
  { id: "percent", label: "Avanço" },
  { id: "lessons", label: "Aulas" },
  { id: "minutes", label: "Tempo" },
];
const EXPLAIN = {
  percent: "Quanto de cada trilha você concluiu em cada mês.",
  lessons: "Aulas concluídas por mês em cada trilha.",
  minutes: "Tempo de aulas e simulados por mês em cada trilha.",
};

/** Barras mês a mês por trilha e as que mais avançaram. */
export default function EvolutionPanel({ stats }) {
  const [months, setMonths] = useState(6);
  const [metric, setMetric] = useState("percent");
  const [picked, setPicked] = useState(null);
  const { rows, active, series, pace } = useMemo(
    () => buildEvolution(stats, months, metric, picked),
    [stats, months, metric, picked],
  );
  const shown = series.map(({ id }) => id);
  const toggle = (id) => setPicked(shown.includes(id) ? shown.filter((item) => item !== id) : [...shown, id]);

  return (
    <GlassCard radius="lg" className="p-5 sm:p-7">
      <h2 className="font-heading text-[20px] font-extrabold tracking-[-0.02em] text-ink">Evolução por trilha</h2>
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">{EXPLAIN[metric]}</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Segmented options={METRICS} value={metric} onChange={setMetric} />
        <Segmented options={PERIODS} value={months} onChange={setMonths} />
      </div>

      {pace.length ? (
        <p className="mt-4 flex flex-wrap items-center gap-2 rounded-[16px] bg-ink/[0.05] px-4 py-3 text-[12.5px] leading-relaxed text-ink-soft">
          <TrendingUp className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          Onde você avança mais rápido:
          <strong className="font-heading text-[13px] font-extrabold text-ink">{pace[0].title}</strong>
          <span className="num text-ink">+{pace[0].gain}%</span>
          nos últimos {months} meses
        </p>
      ) : null}

      {active.length ? (
        <>
          <div role="group" aria-label="Trilhas no gráfico" className="mt-5 flex flex-wrap gap-2">
            {active.map(({ id, title }) => {
              const position = shown.indexOf(id);
              const on = position >= 0;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  disabled={on ? shown.length === 1 : shown.length >= MAX_SERIES}
                  onClick={() => toggle(id)}
                  className={cn(
                    "inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 text-[12.5px] font-semibold transition-colors",
                    on ? "border-ink/40 text-ink" : "border-ink/15 text-ink-muted hover:text-ink disabled:opacity-45",
                  )}
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-ink/25" style={on ? { background: COLORS[position] } : undefined} />
                  {title}
                </button>
              );
            })}
          </div>
          <div className="mt-5">
            <MonthlyTracksChart rows={rows} series={series} metric={metric} />
          </div>
        </>
      ) : (
        <p className="mt-5 rounded-[16px] border border-dashed border-ink/15 px-6 py-12 text-center text-[13px] text-ink-muted">
          Nenhuma atividade neste período. Conclua uma aula para ver sua evolução aqui.
        </p>
      )}

      {pace.length ? (
        <div className="mt-7 border-t border-ink/10 pt-6">
          <h3 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Onde você avança mais rápido</h3>
          <PaceList pace={pace} />
        </div>
      ) : null}
    </GlassCard>
  );
}