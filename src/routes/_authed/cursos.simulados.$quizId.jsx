import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import QuizRunner from "@/components/simulados/QuizRunner";
import QuizSetup from "@/components/simulados/QuizSetup";
import { drawQuiz, getQuiz } from "@/lib/quiz-fns";

export const Route = createFileRoute("/_authed/cursos/simulados/$quizId")({
  loader: async ({ params }) => {
    const data = await getQuiz({ data: { id: params.quizId } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData?.quiz?.title ? `${loaderData.quiz.title} · Pilaris` : "Simulado · Pilaris" }],
  }),
  component: QuizPage,
});

function QuizPage() {
  const data = Route.useLoaderData();
  return <Quiz key={data.quiz.id} {...data} />;
}

function Quiz({ quiz, available, average, attempts_count: attempts }) {
  const draw = useServerFn(drawQuiz);
  const [exam, setExam] = useState(null);
  const start = useMutation({
    mutationFn: async ({ count, target }) => ({ target, questions: await draw({ data: { quizId: quiz.id, count } }) }),
    onSuccess: (next) => {
      setExam(next);
      window.scrollTo({ top: 0 });
    },
    onError: () => toast.error("Não foi possível sortear as questões. Tente de novo."),
  });

  if (exam) return <QuizRunner quiz={quiz} questions={exam.questions} target={exam.target} onRestart={() => setExam(null)} />;
  return (
    <QuizSetup quiz={quiz} available={available} average={average} attempts={attempts} pending={start.isPending} onStart={start.mutate} />
  );
}