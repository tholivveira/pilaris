import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

export default function StreakBadge({ days = 0 }) {
  const active = days > 0;

  return (
    <span
      title={active ? `${days} ${days === 1 ? "dia" : "dias"} seguidos de estudo` : "Comece hoje a sua sequência"}
      className={cn(
        "relative flex items-center gap-1.5 overflow-hidden rounded-full border px-2.5 py-1",
        active ? "border-brand2/45 bg-brand2/12" : "border-ink/12 bg-ink/[0.05]",
      )}
    >
      {active ? (
        <span
          aria-hidden="true"
          className="absolute -left-1.5 -top-1.5 h-7 w-7 rounded-full bg-brand2/45 blur-[9px]"
        />
      ) : null}

      <span className="relative flex h-4 w-4 items-center justify-center">
        <Flame
          className={cn("h-3.5 w-3.5 flame-flicker", active ? "text-brand2" : "text-ink-muted")}
          strokeWidth={2.1}
          fill="currentColor"
          fillOpacity={active ? 0.32 : 0.12}
        />
      </span>

      <span className={cn("num relative text-[11px] font-semibold", active ? "text-brand2" : "text-ink-muted")}>
        {days}
      </span>
      <span
        className={cn(
          "relative text-[9px] font-bold uppercase tracking-[0.14em]",
          active ? "text-brand2/75" : "text-ink-muted",
        )}
      >
        {days === 1 ? "dia" : "dias"}
      </span>
    </span>
  );
}