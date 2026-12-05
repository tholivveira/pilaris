import { createFileRoute, notFound } from "@tanstack/react-router";
import QuizRunner from "@/components/simulados/QuizRunner";
import { getQuiz } from "@/lib/server-fns";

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
  const { quiz, questions } = Route.useLoaderData();
  return <QuizRunner quiz={quiz} questions={questions} />;
}