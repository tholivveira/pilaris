import { Link } from "@tanstack/react-router";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LessonRow({ lesson, index }) {
  const done = lesson.status === "concluida";

  return (
    <Link
      to="/cursos/$trackId/$lessonId"
      params={{ trackId: lesson.track_id, lessonId: lesson.id }}
      className="flex items-center gap-3 rounded-[16px] px-2.5 py-2.5 transition-colors duration-200 hover:bg-ink/[0.05]"
    >
      <span
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold",
          done ? "border-transparent bg-brand text-brand-ink" : "border-ink/15 text-ink-muted",
        )}
      >
        {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : index}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-semibold text-ink">{lesson.title}</span>
        <span className="block truncate text-[11px] text-ink-muted">
          {lesson.duration_min ? `${lesson.duration_min} min · ` : ""}
          {lesson.summary}
        </span>
      </span>

      <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.8} />
    </Link>
  );
}