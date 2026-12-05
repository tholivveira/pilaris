import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, Clock3 } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import ProgressBar from "@/components/glass/ProgressBar";
import Chip from "@/components/glass/Chip";

export default function TrackCard({ track }) {
  const pct = track.lesson_count ? Math.round((track.completed_count / track.lesson_count) * 100) : 0;

  return (
    <Link to="/cursos/$trackId" params={{ trackId: track.id }} className="group block h-full">
      <GlassCard
        radius="lg"
        className="flex h-full flex-col p-5 transition-transform duration-300 group-hover:-translate-y-0.5 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <Chip>{track.level}</Chip>
          <ArrowUpRight className="h-4 w-4 text-ink-muted transition-colors duration-200 group-hover:text-brand" />
        </div>

        <h3 className="mt-3 font-heading text-[19px] font-extrabold leading-tight tracking-[-0.025em] text-ink">
          {track.title}
        </h3>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">{track.tagline}</p>

        <div className="mt-4 flex items-center gap-3 text-[11px] font-semibold text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.8} />
            {track.lesson_count} aulas
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5" strokeWidth={1.8} />
            {Math.max(1, Math.round(track.total_minutes / 60))} h
          </span>
        </div>

        <div className="mt-auto pt-4">
          {track.completed_count ? (
            <>
              <ProgressBar value={pct} />
              <p className="num mt-2 text-[10.5px] uppercase tracking-[0.14em] text-ink-muted">
                {track.completed_count}/{track.lesson_count} concluídas
              </p>
            </>
          ) : (
            <p className="num text-[10.5px] uppercase tracking-[0.14em] text-ink-muted">Não iniciada</p>
          )}
        </div>
      </GlassCard>
    </Link>
  );
}