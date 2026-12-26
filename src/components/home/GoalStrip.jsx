import { Link } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import ProgressBar from "@/components/glass/ProgressBar";
import { useFlame } from "@/hooks/use-flame";
import { useToday } from "@/hooks/use-today";

/** Meta do dia em uma faixa, com a chama acesa enquanto se estuda. */
export default function GoalStrip() {
  const { items, burned } = useToday();
  const canvasRef = useFlame(burned);

  return (
    <GlassCard as={Link} to="/" radius="sm" className="flex items-center gap-3 p-2 pr-4">
      <span aria-hidden="true" className="dark block h-[52px] w-[44px] shrink-0 overflow-hidden rounded-[12px] bg-surface">
        <canvas ref={canvasRef} className="h-full w-full" />
      </span>
      <span className="block min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-3">
          <span className="text-[12.5px] font-bold text-ink">{burned >= 1 ? "Meta de hoje concluída" : "Meta de hoje"}</span>
          <span className="num text-[13px] font-semibold text-ink">{Math.floor(burned * 100)}%</span>
        </span>
        <ProgressBar value={Math.round(burned * 100)} tone="accent" className="mt-1.5" />
        <span className="num mt-1.5 flex flex-wrap gap-x-3 text-[11px] text-ink-muted">
          {items.map((item) => (
            <span key={item.id}>
              {item.value}/{item.goal} {item.unit}
            </span>
          ))}
        </span>
      </span>
    </GlassCard>
  );
}