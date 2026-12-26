import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { GENERAL } from "@/lib/quiz";

// Ferramenta do Tutor: somente os dados de quem conversa, mesmo quando é administrador.
export const Route = createFileRoute("/api/agent/my-progress")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      GET: async ({ context }) => {
        const { entities } = context.getBase44();
        const mine = { created_by_id: context.user.id };
        const [tracks, lessons, progress, quizzes, attempts] = await Promise.all([
          entities.Track.list("order", 50),
          entities.Lesson.list("order", 500),
          entities.LessonProgress.filter({ ...mine, status: "concluida" }, { sort: "-updated_date", limit: 500 }),
          entities.Quiz.list("order", 100),
          entities.QuizAttempt.filter(mine, { sort: "-finished_at", limit: 20 }),
        ]);
        const done = new Set(progress.items.map((row) => row.lesson_id));
        const quizTitles = new Map([GENERAL, ...quizzes].map((quiz) => [quiz.id, quiz.title]));

        return Response.json({
          student_name: context.user.full_name ?? null,
          tracks: tracks.map((track) => {
            const own = lessons.filter((lesson) => lesson.track_id === track.id);
            const next = own.find((lesson) => !done.has(lesson.id));
            return {
              id: track.id,
              title: track.title,
              level: track.level,
              lessons_total: own.length,
              lessons_done: own.filter((lesson) => done.has(lesson.id)).length,
              next_lesson: next ? { id: next.id, title: next.title } : null,
            };
          }),
          recent_quiz_attempts: attempts.items.map((attempt) => ({
            quiz_id: attempt.quiz_id,
            quiz_title: quizTitles.get(attempt.quiz_id) ?? "Simulado",
            score_percent: attempt.score,
            correct: attempt.correct_count,
            total: attempt.total,
            finished_at: attempt.finished_at ?? null,
          })),
        });
      },
    },
  },
});