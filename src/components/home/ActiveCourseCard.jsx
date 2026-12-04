import { Link } from "@tanstack/react-router";
import { Clock, Layers, Play } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import Chip from "@/components/glass/Chip";
import ProgressBar from "@/components/glass/ProgressBar";

export default function ActiveCourseCard({ course }) {
  return (
    <GlassCard className="p-5">
      <div className="flex items-start justify-between gap-3">
        <Chip>Em andamento</Chip>
        <span className="num text-[15px] font-semibold text-ink">{course.progress}%</span>
      </div>

      <h3 className="mt-3.5 font-heading text-[19px] font-extrabold leading-[1.2] tracking-[-0.025em] text-ink">
        {course.title}
      </h3>
      <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-ink-muted">
        <Layers className="h-3.5 w-3.5" strokeWidth={1.7} />
        {course.track}
      </p>

      <ProgressBar value={course.progress} className="mt-4" />

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-ink-soft">{course.lesson}</p>
          <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-ink-muted">
            <Clock className="h-3 w-3" strokeWidth={1.7} />
            <span className="num">{course.meta}</span>
          </p>
        </div>
        <Link
          to="/cursos"
          aria-label={`Continuar ${course.title}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-brand-ink shadow-[0_14px_26px_-14px_var(--brand-glow)] transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          <Play className="h-4 w-4 translate-x-[1px]" strokeWidth={2.2} />
        </Link>
      </div>
    </GlassCard>
  );
}