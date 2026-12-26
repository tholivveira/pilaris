import GlassCard from "@/components/glass/GlassCard";
import ProgressBar from "@/components/glass/ProgressBar";
import FuelBurner from "@/components/home/FuelBurner";
import GoalDialog from "@/components/home/GoalDialog";
import StreakBadge from "@/components/home/StreakBadge";
import { useToday } from "@/hooks/use-today";

export default function DailyGoalCard({ streak }) {
  const { items, burned } = useToday();
  const percent = Math.floor(burned * 100);

  return (
    <GlassCard className="flex items-center gap-4 p-4">
      <FuelBurner burned={burned} />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-[14px] font-extrabold text-ink">Meta do dia</h2>
          <StreakBadge days={streak} />
        </div>
        <p className="num mt-1 text-[28px] font-semibold leading-tight text-ink">{percent}%</p>
        <p className="text-[12px] leading-relaxed text-ink-muted">
          {burned >= 1 ? "Todo o combustível de hoje foi queimado." : "Aulas e cálculos alimentam a chama."}
        </p>

        <ul className="mt-3 space-y-2.5">
          {items.map((item) => (
            <li key={item.id}>
              <div className="flex items-baseline justify-between gap-2 text-[12px] font-semibold text-ink-soft">
                {item.label}
                <span className="num shrink-0 text-ink">
                  {item.value}/{item.goal}
                  {item.id === "minutes" ? " min" : ""}
                </span>
              </div>
              <ProgressBar value={Math.round((item.value / item.goal) * 100)} tone="accent" className="mt-1.5" />
            </li>
          ))}
        </ul>
        <div className="mt-1.5">
          <GoalDialog />
        </div>
      </div>
    </GlassCard>
  );
}