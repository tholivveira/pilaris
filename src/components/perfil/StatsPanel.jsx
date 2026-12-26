import GlassCard from "@/components/glass/GlassCard";
import ReportButton from "@/components/laboratorio/ReportButton";
import StudyTimeChart from "@/components/perfil/StudyTimeChart";
import { useDailyGoals } from "@/hooks/use-daily-goals";
import { buildProgressReport } from "@/lib/progress-report";
import { grade } from "@/lib/quiz";
import { formatMinutes, goalDays } from "@/lib/study-metrics";

export default function StatsPanel({ stats, userName }) {
  const { totals, tracks, activity } = stats;
  const goals = useDailyGoals();
  const finished = tracks.filter((track) => track.total && track.completed === track.total).length;
  const cells = [
    { value: formatMinutes(totals.minutes), label: "Tempo de estudo" },
    { value: `${finished} de ${tracks.length}`, label: "Cursos finalizados" },
    { value: goalDays(activity, goals).filter((day) => day.burned >= 1).length, label: "Metas diárias cumpridas" },
    { value: totals.avg_score === null ? "-" : grade(totals.avg_score), label: "Média nos simulados" },
  ];

  return (
    <GlassCard radius="lg" className="p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-[20px] font-extrabold tracking-[-0.02em] text-ink">Seu progresso</h2>
        <ReportButton label="Resumo em PDF" build={() => buildProgressReport({ stats, goals, name: userName })} />
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4">
        {cells.map((cell) => (
          <div key={cell.label} className="flex flex-col-reverse justify-end border-l border-ink/15 pl-4">
            <dt className="mt-1 text-[12.5px] leading-snug text-ink-muted">{cell.label}</dt>
            <dd className="num text-[20px] font-semibold leading-tight text-ink">{cell.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-7 flex items-baseline justify-between gap-2">
        <h3 className="text-[13.5px] font-bold text-ink">Últimos 14 dias</h3>
        <span className="text-[12px] text-ink-muted">minutos por dia</span>
      </div>
      <StudyTimeChart activity={activity} goal={goals.minutes} />
    </GlassCard>
  );
}