import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { GENERAL, averageOf, quizTitle } from "@/lib/quiz";

const id = z.string().min(1).max(64);
const inQuiz = (quizId) => (quizId === GENERAL.id ? {} : { quiz_id: quizId });

const findQuiz = async (entities, quizId) => {
  if (quizId === GENERAL.id) return GENERAL;
  return entities.Quiz.get(quizId).catch((error) => {
    if (error?.status === 404) return null;
    throw error;
  });
};

function shuffle(items) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export const listQuizzes = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const { Quiz, QuizQuestion, QuizAttempt } = context.getBase44().entities;
    const [quizzes, counts, { items: attempts }] = await Promise.all([
      Quiz.list("order", 50),
      QuizQuestion.aggregate({ groupBy: "quiz_id" }),
      QuizAttempt.filter({ created_by_id: context.user.id }, { sort: "-finished_at", limit: 200 }),
    ]);
    const countOf = new Map(counts.rows.map((row) => [row.quiz_id, row.count]));
    const describe = (quiz, question_count) => {
      const own = attempts.filter((attempt) => attempt.quiz_id === quiz.id);
      return { ...quiz, question_count, attempts_count: own.length, average: averageOf(own) };
    };
    const byId = new Map(quizzes.map((quiz) => [quiz.id, quiz]));

    return {
      general: describe(GENERAL, counts.rows.reduce((total, row) => total + row.count, 0)),
      quizzes: quizzes.map((quiz) => describe(quiz, countOf.get(quiz.id) ?? 0)),
      average: averageOf(attempts),
      attempts_count: attempts.length,
      recent: attempts.slice(0, 8).map((attempt) => ({
        id: attempt.id,
        title: quizTitle(byId.get(attempt.quiz_id), attempt.quiz_id),
        score: attempt.score,
        target: attempt.target ?? null,
      })),
    };
  });

/** Dados da tela em que o aluno monta o simulado. */
export const getQuiz = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id }))
  .handler(async ({ data, context }) => {
    const { entities } = context.getBase44();
    const quiz = await findQuiz(entities, data.id);
    if (!quiz) return null;
    const [available, attempts] = await Promise.all([
      entities.QuizQuestion.count(inQuiz(quiz.id)),
      entities.QuizAttempt.filter(
        { created_by_id: context.user.id, quiz_id: quiz.id },
        { sort: "-finished_at", limit: 200 },
      ),
    ]);
    return { quiz, available, average: averageOf(attempts.items), attempts_count: attempts.items.length };
  });

/** Sorteia as questões, sem enviar o gabarito. */
export const drawQuiz = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ quizId: id, count: z.number().int().min(1).max(60) }))
  .handler(async ({ data, context }) => {
    const page = await context.getBase44().entities.QuizQuestion.filter(inQuiz(data.quizId), { limit: 500 });
    return shuffle(page.items)
      .slice(0, data.count)
      .map(({ id: questionId, statement, option_a, option_b, option_c, option_d }) => ({
        id: questionId,
        statement,
        option_a,
        option_b,
        option_c,
        option_d,
      }));
  });

export const submitQuiz = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      quizId: id,
      questionIds: z.array(id).min(1).max(60),
      answers: z.record(z.string().max(64), z.enum(["A", "B", "C", "D"])),
      target: z.number().min(0).max(10),
      durationSec: z.number().int().min(0).max(36000),
    }),
  )
  .handler(async ({ data, context }) => {
    const { QuizQuestion, QuizAttempt } = context.getBase44().entities;
    const page = await QuizQuestion.filter({ ...inQuiz(data.quizId), id: { $in: data.questionIds } }, { limit: 60 });
    const byId = new Map(page.items.map((question) => [question.id, question]));
    const results = [...new Set(data.questionIds)]
      .map((questionId) => byId.get(questionId))
      .filter(Boolean)
      .map((question) => {
        const chosen = data.answers[question.id] ?? null;
        return {
          id: question.id,
          statement: question.statement,
          chosen,
          correct: question.correct,
          explanation: question.explanation ?? null,
          ok: chosen === question.correct,
        };
      });
    if (!results.length) throw new Error("As questões deste simulado não existem mais.");

    const attempt = {
      score: Math.round((results.filter((item) => item.ok).length / results.length) * 100),
      correct_count: results.filter((item) => item.ok).length,
      total: results.length,
      target: data.target,
      duration_sec: data.durationSec,
    };
    await QuizAttempt.create({ ...attempt, quiz_id: data.quizId, finished_at: new Date().toISOString() });
    return { ...attempt, results };
  });

// Tentativas do próprio aluno, para exportação (administradores também recebem só as suas).
export const listMyAttempts = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const { QuizAttempt, Quiz, Track } = context.getBase44().entities;
    const [page, quizzes, tracks] = await Promise.all([
      QuizAttempt.filter({ created_by_id: context.user.id }, { sort: "-finished_at", limit: 500 }),
      Quiz.list("order", 200),
      Track.list("order", 50),
    ]);
    const quizById = new Map(quizzes.map((quiz) => [quiz.id, quiz]));
    const trackNames = new Map(tracks.map((track) => [track.id, track.title]));

    return page.items.map((attempt) => {
      const quiz = quizById.get(attempt.quiz_id);
      return {
        quiz_title: quizTitle(quiz, attempt.quiz_id),
        track_title: trackNames.get(quiz?.track_id) ?? "",
        score: attempt.score,
        correct_count: attempt.correct_count,
        total: attempt.total,
        duration_sec: attempt.duration_sec ?? 0,
        finished_at: attempt.finished_at ?? null,
      };
    });
  });