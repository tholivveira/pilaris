import GlassCard from "@/components/glass/GlassCard";
import ProgressBar from "@/components/glass/ProgressBar";
import StreakBadge from "@/components/home/StreakBadge";

export default function DailyGoalCard({ goal }) {
  const percent = Math.round((goal.minutes / goal.goal) * 100);
  const remaining = Math.max(goal.goal - goal.minutes, 0);

  return (
    <GlassCard className="p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-ink-muted">Meta do dia</p>
        <StreakBadge days={goal.streakDays} />
      </div>

      <p className="mt-3 font-heading text-[26px] font-extrabold tracking-[-0.03em] text-ink">
        <span className="num">{goal.minutes}</span>
        <span className="num text-ink-muted"> / {goal.goal}</span>
        <span className="ml-1.5 font-heading text-[13px] font-semibold tracking-normal text-ink-muted">min</span>
      </p>

      <ProgressBar value={percent} tone="accent" className="mt-3.5 h-2" />
      <p className="mt-2.5 text-[12px] text-ink-muted">
        {remaining > 0
          ? `Faltam ${remaining} minutos para fechar a meta de hoje.`
          : "Meta de hoje concluída. Bom trabalho."}
      </p>
    </GlassCard>
  );
}