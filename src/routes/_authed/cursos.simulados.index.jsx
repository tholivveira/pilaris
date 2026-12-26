import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Play } from "lucide-react";
import { glassButton } from "@/components/glass/GlassButton";
import GlassCard from "@/components/glass/GlassCard";
import SectionHeader from "@/components/glass/SectionHeader";
import AverageCard from "@/components/simulados/AverageCard";
import QuizCard from "@/components/simulados/QuizCard";
import { GENERAL } from "@/lib/quiz";
import { exportHistoryCsv, exportHistoryPdf } from "@/lib/quiz-export";
import { listMyAttempts, listQuizzes } from "@/lib/quiz-fns";

export const Route = createFileRoute("/_authed/cursos/simulados/")({
  loader: () => listQuizzes(),
  head: () => ({
    meta: [
      { title: "Simulados · Pilaris" },
      { name: "description", content: "Simulados de Engenharia Civil com quantidade de questões e média à sua escolha." },
    ],
  }),
  component: SimuladosPage,
});

function SimuladosPage() {
  const { general, quizzes, average, attempts_count: count, recent } = Route.useLoaderData();
  const loadAttempts = useServerFn(listMyAttempts);
  const exportHistory = async (format) => {
    const attempts = await loadAttempts();
    if (format === "pdf") await exportHistoryPdf(attempts);
    else exportHistoryCsv(attempts);
  };

  return (
    <div className="space-y-4">
      <Link
        to="/cursos"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-[13px] font-semibold text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2} />
        Cursos
      </Link>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <GlassCard radius="lg" className="flex flex-col items-start p-6 sm:p-8">
          <h1 className="display-title text-[30px] text-ink sm:text-[36px]">Simulados</h1>
          <p className="mt-3 max-w-[46ch] text-[14px] leading-relaxed text-ink-soft">
            Escolha quantas questões quer responder e a média que pretende atingir. O sorteio muda a cada tentativa.
          </p>
          <div className="mt-auto pt-7">
            <Link to="/cursos/simulados/$quizId" params={{ quizId: GENERAL.id }} className={glassButton({ size: "lg" })}>
              <Play className="h-4 w-4" strokeWidth={2} />
              Montar simulado geral
            </Link>
            <p className="mt-3 text-[12.5px] text-ink-muted">{general.question_count} questões de todos os temas</p>
          </div>
        </GlassCard>
        <AverageCard average={average} count={count} recent={recent} onExport={exportHistory} />
      </div>

      <section className="pt-3">
        <SectionHeader title="Por tema" />
        {quizzes.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {quizzes.map((quiz) => (
              <QuizCard key={quiz.id} quiz={quiz} />
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-[13.5px] text-ink-muted">Nenhum simulado publicado ainda.</p>
        )}
      </section>
    </div>
  );
}