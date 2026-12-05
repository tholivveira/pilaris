import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import StatStrip from "@/components/glass/StatStrip";
import QuizCard from "@/components/simulados/QuizCard";
import { listQuizzes } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/cursos/simulados/")({
  loader: () => listQuizzes(),
  head: () => ({
    meta: [
      { title: "Simulados · Pilaris" },
      {
        name: "description",
        content: "Simulados cronometrados de Engenharia Civil com correção comentada ao final.",
      },
    ],
  }),
  component: SimuladosPage,
});

function SimuladosPage() {
  const quizzes = Route.useLoaderData();
  const bestScores = quizzes.map((quiz) => quiz.best_score).filter((score) => score !== null);
  const questionCount = quizzes.reduce((total, quiz) => total + quiz.question_count, 0);

  const stats = [
    { value: String(quizzes.length).padStart(2, "0"), label: "simulados" },
    { value: String(questionCount).padStart(2, "0"), label: "questões" },
    { value: bestScores.length ? `${Math.max(...bestScores)}%` : "—", label: "melhor nota" },
  ];

  return (
    <div className="space-y-4">
      <Link
        to="/cursos"
        className="inline-flex min-h-[32px] items-center gap-1.5 text-[12px] font-semibold text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
        Cursos
      </Link>

      <GlassCard radius="lg" className="p-6 sm:p-7">
        <p className="eyebrow">Simulados cronometrados</p>
        <h1 className="display-title mt-3 text-[28px] text-ink sm:text-[34px]">Simulados</h1>
        <p className="mt-2 max-w-[52ch] text-[13.5px] leading-relaxed text-ink-soft">
          Tempo controlado, correção imediata e comentário em cada questão. O resultado fica guardado no seu histórico.
        </p>
        <div className="mt-5 rounded-[18px] border border-ink/10 bg-ink/[0.04] py-3">
          <StatStrip stats={stats} />
        </div>
      </GlassCard>

      {quizzes.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} />
          ))}
        </div>
      ) : (
        <p className="py-10 text-center text-[13px] text-ink-muted">Nenhum simulado publicado ainda.</p>
      )}
    </div>
  );
}