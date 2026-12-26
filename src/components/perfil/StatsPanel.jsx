import GlassCard from "@/components/glass/GlassCard";
import StudyTimeChart from "@/components/perfil/StudyTimeChart";
import TrackProgressList from "@/components/perfil/TrackProgressList";
import PerformanceReportButton from "@/components/perfil/PerformanceReportButton";
import { useDailyGoals } from "@/hooks/use-daily-goals";
import { formatMinutes } from "@/lib/study-metrics";

export default function StatsPanel({ stats, userName }) {
  const { totals, tracks, activity } = stats;
  const { minutes: goalMinutes } = useDailyGoals();
  const cells = [
    { value: formatMinutes(totals.minutes), label: "Tempo de estudo" },
    { value: `${totals.lessons_done} / ${totals.lessons_total}`, label: "Aulas concluídas" },
    { value: totals.avg_score === null ? "—" : `${totals.avg_score}%`, label: "Média nos simulados" },
  ];

  return (
    <>
      <GlassCard radius="lg" className="p-5 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow">Estatísticas</p>
            <h2 className="mt-2 font-heading text-[18px] font-extrabold tracking-[-0.02em] text-ink">
              Seu progresso
            </h2>
          </div>
          <PerformanceReportButton stats={stats} name={userName} />
        </div>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">
          Evolução e tempo dedicado, calculados a partir das aulas concluídas e dos simulados.
        </p>

        <div className="mt-5 grid grid-cols-3 divide-x divide-ink/10">
          {cells.map((cell) => (
            <div key={cell.label} className="px-2 first:pl-0 last:pr-0">
              <p className="num text-[15px] font-semibold leading-tight text-ink sm:text-[17px]">{cell.value}</p>
              <p className="mt-1 text-[9px] font-bold uppercase leading-tight tracking-[0.14em] text-ink-muted">
                {cell.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-heading text-[13.5px] font-extrabold tracking-[-0.01em] text-ink">Últimos 14 dias</h3>
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-muted">min / dia</span>
          </div>
          <StudyTimeChart activity={activity} goal={goalMinutes} />
        </div>
      </GlassCard>

      <GlassCard radius="lg" className="p-5 sm:p-7">
        <h2 className="font-heading text-[18px] font-extrabold tracking-[-0.02em] text-ink">Progresso por trilha</h2>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">
          Percentual de aulas concluídas e tempo dedicado em cada trilha.
        </p>
        <TrackProgressList tracks={tracks} />
      </GlassCard>
    </>
  );
}