import { Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";

export function formatClock(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

export default function QuizTimer({ remaining }) {
  const urgent = remaining <= 60;

  return (
    <span
      className={cn(
        "num inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold",
        urgent ? "border-transparent bg-brand text-brand-ink" : "border-ink/15 bg-ink/5 text-ink-soft",
      )}
    >
      <Clock3 className="h-3.5 w-3.5" strokeWidth={2} />
      {formatClock(remaining)}
    </span>
  );
}