import GlassCard from "@/components/glass/GlassCard";
import ProgressBar from "@/components/glass/ProgressBar";
import FuelBurner from "@/components/home/FuelBurner";
import GoalDialog from "@/components/home/GoalDialog";
import StreakBadge from "@/components/home/StreakBadge";

export default function DailyGoalCard({ goal }) {
  const burned = Math.min(goal.minutes / goal.goal, 1);
  const remaining = Math.max(goal.goal - goal.minutes, 0);

  return (
    <GlassCard className="flex items-center gap-4 p-4">
      <FuelBurner burned={burned} />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-ink-muted">Meta do dia</p>
          <StreakBadge days={goal.streakDays} />
        </div>

        <p className="mt-3 font-heading text-[26px] font-extrabold tracking-[-0.03em] text-ink">
          <span className="num">{goal.minutes}</span>
          <span className="num text-ink-muted"> / {goal.goal}</span>
          <span className="ml-1.5 font-heading text-[13px] font-semibold tracking-normal text-ink-muted">min</span>
        </p>

        <ProgressBar value={Math.round(burned * 100)} tone="accent" className="mt-3 h-2" />
        <p className="mt-2.5 text-[12px] leading-relaxed text-ink-muted">
          {remaining > 0
            ? `Combustível para mais ${remaining} min. Estude para alimentar a chama.`
            : "Todo o combustível de hoje foi queimado. Meta concluída."}
        </p>

        <div className="mt-3 flex items-baseline justify-between text-[12.5px] font-semibold text-ink-soft">
          Aulas concluídas hoje
          <span className="num text-ink">
            {goal.lessons} / {goal.lessonsGoal}
          </span>
        </div>
        <ProgressBar value={Math.min(100, Math.round((goal.lessons / goal.lessonsGoal) * 100))} className="mt-2 h-1.5" />
        <div className="mt-1.5">
          <GoalDialog />
        </div>
      </div>
    </GlassCard>
  );
}