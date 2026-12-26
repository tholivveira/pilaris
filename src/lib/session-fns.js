import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { sessionActivity } from "@/lib/sessions";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** Soma tempo ativo e cálculos ao registro do dia. */
export const logStudy = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      date: day,
      kind: z.enum(["aula", "laboratorio"]),
      seconds: z.number().int().min(0).max(3600),
      calcs: z.number().int().min(0).max(200),
    }),
  )
  .handler(async ({ data: { date, kind, seconds, calcs }, context }) => {
    const { StudySession } = context.getBase44().entities;
    const page = await StudySession.filter({ created_by_id: context.user.id, date, kind }, { limit: 1 });
    if (page.items[0]) await StudySession.updateMany({ id: page.items[0].id }, { $inc: { seconds, calcs } });
    else await StudySession.create({ date, kind, seconds, calcs });
    return { ok: true };
  });

/** O que o aluno fez hoje. `since` é a meia-noite no fuso dele. */
export const getToday = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ date: day, since: z.iso.datetime() }))
  .handler(async ({ data, context }) => {
    const { LessonProgress, QuizAttempt, StudySession, Lesson } = context.getBase44().entities;
    const mine = { created_by_id: context.user.id };
    const [progress, attempts, sessions] = await Promise.all([
      LessonProgress.filter({ ...mine, status: "concluida", completed_at: { $gte: data.since } }, { limit: 100 }),
      QuizAttempt.filter({ ...mine, finished_at: { $gte: data.since } }, { limit: 100 }),
      StudySession.filter({ ...mine, date: data.date }, { limit: 20 }),
    ]);
    const ids = progress.items.map((row) => row.lesson_id);
    const lessons = ids.length ? (await Lesson.filter({ id: { $in: ids } }, { limit: 100 })).items : [];
    const duration = new Map(lessons.map((lesson) => [lesson.id, lesson.duration_min || 0]));

    return [
      ...progress.items.map((row) => ({ at: row.completed_at, minutes: duration.get(row.lesson_id) ?? 0, lesson: true })),
      ...attempts.items.map((row) => ({ at: row.finished_at, minutes: Math.round((row.duration_sec || 0) / 60) })),
      ...sessionActivity(sessions.items),
    ];
  });