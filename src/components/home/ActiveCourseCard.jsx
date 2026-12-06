import { Link } from "@tanstack/react-router";
import { Clock, Layers, Play } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import Chip from "@/components/glass/Chip";
import ProgressBar from "@/components/glass/ProgressBar";

export default function ActiveCourseCard({ course }) {
  if (!course) {
    return (
      <GlassCard className="p-5">
        <Chip tone="neutral">Nenhuma trilha iniciada</Chip>
        <h3 className="mt-3 font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">
          Comece pela primeira trilha
        </h3>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">
          Escolha um tema em Cursos e o seu progresso aparece aqui.
        </p>
        <Link
          to="/cursos"
          className="mt-4 inline-flex min-h-[40px] items-center rounded-full bg-brand px-4 text-[12.5px] font-bold text-brand-ink"
        >
          Ver trilhas
        </Link>
      </GlassCard>
    );
  }

  const target = course.next
    ? { to: "/cursos/$trackId/$lessonId", params: { trackId: course.id, lessonId: course.next.id } }
    : { to: "/cursos/$trackId", params: { trackId: course.id } };

  return (
    <GlassCard className="p-5">
      <div className="flex items-start justify-between gap-3">
        <Chip>{course.progress > 0 ? "Em andamento" : "Começar"}</Chip>
        <span className="num text-[15px] font-semibold text-ink">{course.progress}%</span>
      </div>

      <h3 className="mt-3.5 font-heading text-[19px] font-extrabold leading-[1.2] tracking-[-0.025em] text-ink">
        {course.title}
      </h3>
      <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-ink-muted">
        <Layers className="h-3.5 w-3.5" strokeWidth={1.7} />
        {course.level} · <span className="num">{course.completed}</span> de <span className="num">{course.total}</span> aulas
      </p>

      <ProgressBar value={course.progress} className="mt-4" />

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-ink-soft">
            {course.next ? course.next.title : "Trilha concluída"}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-ink-muted">
            <Clock className="h-3 w-3" strokeWidth={1.7} />
            <span className="num">
              {course.next?.duration_min ? `${course.next.duration_min} min` : `${course.total} aulas`}
            </span>
          </p>
        </div>
        <Link
          to={target.to}
          params={target.params}
          aria-label={course.next ? `Continuar ${course.title}` : `Abrir ${course.title}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-brand-ink shadow-[0_14px_26px_-14px_var(--brand-glow)] transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          <Play className="h-4 w-4 translate-x-[1px]" strokeWidth={2.2} />
        </Link>
      </div>
    </GlassCard>
  );
}