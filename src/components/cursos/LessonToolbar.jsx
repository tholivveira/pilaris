import { Link } from "@tanstack/react-router";
import { ArrowLeft, Maximize2, Minimize2 } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";

export default function LessonToolbar({ trackId, trackTitle, focus }) {
  if (focus.active) {
    return (
      <div className="sticky top-3 z-30 flex justify-end">
        <GlassButton variant="glass" size="sm" onClick={focus.exit}>
          <Minimize2 className="h-4 w-4" strokeWidth={2} />
          Sair da tela cheia
        </GlassButton>
      </div>
    );
  }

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
      <GlassButton variant="glass" size="sm" onClick={focus.enter} className="shrink-0">
        <Maximize2 className="h-4 w-4" strokeWidth={2} />
        Tela cheia
      </GlassButton>
    </div>
  );
}