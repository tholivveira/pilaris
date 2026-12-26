import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatMinutes } from "@/lib/study-metrics";

/** Atividade com caixa de conclusão. Tocar no título abre a edição. */
export default function TaskRow({ task, trackName, onToggle, onEdit, children }) {
  return (
    <div className="flex items-start gap-1">
      <button
        type="button"
        role="checkbox"
        aria-checked={Boolean(task.done)}
        aria-label={`Concluir ${task.title}`}
        onClick={onToggle}
        className="grid h-9 w-9 shrink-0 place-items-center"
      >
        <span className={cn("grid h-5 w-5 place-items-center rounded-full border-2 transition-colors", task.done ? "border-brand2 bg-brand2 text-surface-solid" : "border-ink/35")}>
          {task.done ? <Check className="h-3 w-3" strokeWidth={3.5} /> : null}
        </span>
      </button>
      <div className="min-w-0 flex-1 pt-1.5">
        <button type="button" onClick={onEdit} className="block w-full text-left">
          <span className={cn("block break-words text-[13.5px] font-semibold leading-snug text-ink", task.done && "text-ink-muted line-through")}>
            {task.title}
          </span>
          <span className="num mt-0.5 block text-[11.5px] text-ink-muted">
            {task.start ? `${task.start}, ` : ""}
            {formatMinutes(task.minutes)}
          </span>
        </button>
        {trackName ? (
          <Link to="/cursos/$trackId" params={{ trackId: task.track_id }} className="mt-1 inline-block text-[11.5px] font-semibold text-ink-soft underline underline-offset-4 hover:text-ink">
            {trackName}
          </Link>
        ) : null}
      </div>
      {children}
    </div>
  );
}