import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import { grade } from "@/lib/quiz";

export default function QuizCard({ quiz }) {
  return (
    <GlassCard
      as={Link}
      to="/cursos/simulados/$quizId"
      params={{ quizId: quiz.id }}
      className="group flex h-full flex-col p-5 hover:-translate-y-0.5"
    >
      <span className="flex items-start justify-between gap-3">
        <span className="font-heading text-[17px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{quiz.title}</span>
        <ArrowUpRight className="h-5 w-5 shrink-0 text-ink-muted transition-colors group-hover:text-ink" strokeWidth={1.8} />
      </span>
      {quiz.description ? <span className="mt-1.5 block text-[13px] leading-relaxed text-ink-soft">{quiz.description}</span> : null}
      <span className="mt-auto flex items-baseline justify-between gap-3 pt-5 text-[12.5px] text-ink-muted">
        <span>{quiz.question_count} questões no banco</span>
        {quiz.average === null ? (
          <span>Não feito</span>
        ) : (
          <span>
            Média <span className="num text-[15px] font-semibold text-ink">{grade(quiz.average)}</span>
          </span>
        )}
      </span>
    </GlassCard>
  );
}