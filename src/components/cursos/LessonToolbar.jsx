import { Link } from "@tanstack/react-router";
import { ArrowLeft, Highlighter, Maximize2 } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";

export default function LessonToolbar({ trackId, trackTitle, focus, annotating, noteCount, onAnnotate }) {
  const enterFullscreen = () => {
    document.documentElement.requestFullscreen?.().catch(() => {});
    focus.enter();
  };

  return (
    <div className="flex items-center justify-between gap-3">
      <Link
        to="/cursos/$trackId"
        params={{ trackId }}
        className="inline-flex min-h-[44px] min-w-0 items-center gap-1.5 text-[12px] font-semibold text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
        <span className="truncate">{trackTitle}</span>
      </Link>
      <div className="flex shrink-0 gap-2">
        <GlassButton variant={annotating ? "primary" : "glass"} size="sm" aria-pressed={annotating} onClick={onAnnotate}>
          <Highlighter className="h-4 w-4" strokeWidth={2} />
          Anotar
          {noteCount ? <span className="num text-[12px]">{noteCount}</span> : null}
        </GlassButton>
        {focus.active ? null : (
          <GlassButton variant="glass" size="sm" aria-label="Tela cheia" onClick={enterFullscreen}>
            <Maximize2 className="h-4 w-4" strokeWidth={2} />
            <span className="hidden sm:inline">Tela cheia</span>
          </GlassButton>
        )}
      </div>
    </div>
  );
}