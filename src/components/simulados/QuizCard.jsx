import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock3, ListChecks } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import Chip from "@/components/glass/Chip";

export default function QuizCard({ quiz }) {
  const done = quiz.best_score !== null;

  return (
    <Link to="/cursos/simulados/$quizId" params={{ quizId: quiz.id }} className="group block h-full">
      <GlassCard
        radius="lg"
        className="flex h-full flex-col p-5 transition-transform duration-300 group-hover:-translate-y-0.5"
      >
        <div className="flex items-start justify-between gap-3">
          <Chip tone={done ? "brand" : "neutral"}>{done ? `Melhor: ${quiz.best_score}%` : "Não realizado"}</Chip>
          <ArrowUpRight className="h-4 w-4 text-ink-muted transition-colors duration-200 group-hover:text-brand" />
        </div>

        <h3 className="mt-3 font-heading text-[18px] font-extrabold leading-tight tracking-[-0.025em] text-ink">
          {quiz.title}
        </h3>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">{quiz.description}</p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <ListChecks className="h-3.5 w-3.5" strokeWidth={1.8} />
            {quiz.question_count} questões
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5" strokeWidth={1.8} />
            {quiz.duration_min} min
          </span>
        </div>
      </GlassCard>
    </Link>
  );
}