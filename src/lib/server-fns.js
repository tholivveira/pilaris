import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { sessionActivity } from "@/lib/sessions";
import { LEVELS } from "@/lib/shelves";

// Acervo da Biblioteca, com a contagem de cada filtro já considerando os demais.
export const listBooks = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ q: z.string().max(80).optional(), shelf: z.string().max(80).optional(), level: z.enum(LEVELS).optional() }))
  .handler(async ({ data, context }) => {
    const { Book } = context.getBase44().entities;
    const q = (data.q ?? "").trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const search = q ? { $or: ["title", "author", "shelf"].map((field) => ({ [field]: { $regex: q, $options: "i" } })) } : {};
    const shelf = data.shelf ? { shelf: data.shelf } : {};
    const level = data.level ? { level: data.level } : {};

    const [page, names, byShelf, byLevel] = await Promise.all([
      Book.filter({ ...search, ...shelf, ...level }, { sort: "shelf_order", limit: 200 }),
      Book.aggregate({ groupBy: "shelf", min: ["shelf_order"] }),
      Book.aggregate({ query: { ...search, ...level }, groupBy: "shelf" }),
      Book.aggregate({ query: { ...search, ...shelf }, groupBy: "level" }),
    ]);
    const countOf = (rows, field, id) => rows.find((row) => row[field] === id)?.count ?? 0;

    return {
      books: page.items,
      shelves: names.rows
        .sort((a, b) => a.min_shelf_order - b.min_shelf_order)
        .map((row) => ({ id: row.shelf, count: countOf(byShelf.rows, "shelf", row.shelf) })),
      levels: LEVELS.map((id) => ({ id, count: countOf(byLevel.rows, "level", id) })),
    };
  });

export const getBook = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(({ data, context }) =>
    context
      .getBase44()
      .entities.Book.get(data.id)
      .catch((error) => {
        if (error?.status === 404) return null;
        throw error;
      }),
  );

/* ---------------- Cursos ---------------- */

const statusMap = (rows) => new Map(rows.map((row) => [row.lesson_id, row.status]));

export const listTracks = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const [tracks, lessons, progress] = await Promise.all([
      base44.entities.Track.list("order", 50),
      base44.entities.Lesson.list("order", 500),
      base44.entities.LessonProgress.list("-updated_date", 500),
    ]);
    const statuses = statusMap(progress);

    return tracks.map((track) => {
      const items = lessons.filter((lesson) => lesson.track_id === track.id);
      const next = items.find((lesson) => statuses.get(lesson.id) !== "concluida");
      return {
        ...track,
        lesson_count: items.length,
        completed_count: items.filter((lesson) => statuses.get(lesson.id) === "concluida").length,
        total_minutes: items.reduce((total, lesson) => total + (lesson.duration_min || 0), 0),
        next_lesson: next ? { id: next.id, title: next.title } : null,
      };
    });
  });

export const getTrack = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const track = await base44.entities.Track.get(data.id).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!track) return null;

    const [lessonsPage, progressPage, exerciseCount] = await Promise.all([
      base44.entities.Lesson.filter({ track_id: track.id }, { sort: "order", limit: 200 }),
      base44.entities.LessonProgress.filter({ track_id: track.id }, { limit: 200 }),
      base44.entities.Exercise.count({ track_id: track.id }),
    ]);
    const statuses = statusMap(progressPage.items);
    const lessons = lessonsPage.items.map((lesson) => ({
      ...lesson,
      status: statuses.get(lesson.id) ?? "pendente",
    }));
    const next = lessons.find((lesson) => lesson.status !== "concluida");

    return {
      track,
      lessons,
      completed_count: lessons.filter((lesson) => lesson.status === "concluida").length,
      next_lesson_id: next?.id ?? null,
      exercise_count: exerciseCount,
    };
  });

export const getLesson = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const lesson = await base44.entities.Lesson.get(data.id).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!lesson) return null;

    const [track, siblingsPage, progressPage] = await Promise.all([
      base44.entities.Track.get(lesson.track_id).catch(() => null),
      base44.entities.Lesson.filter({ track_id: lesson.track_id }, { sort: "order", limit: 200 }),
      base44.entities.LessonProgress.filter({ lesson_id: lesson.id }, { limit: 1 }),
    ]);
    const siblings = siblingsPage.items;
    const index = siblings.findIndex((item) => item.id === lesson.id);
    const brief = (item) => (item ? { id: item.id, title: item.title } : null);

    return {
      lesson,
      track,
      position: index + 1,
      total: siblings.length,
      prev: index > 0 ? brief(siblings[index - 1]) : null,
      next: index >= 0 && index < siblings.length - 1 ? brief(siblings[index + 1]) : null,
      status: progressPage.items[0]?.status ?? "pendente",
    };
  });

export const setLessonStatus = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ lessonId: z.string().min(1), trackId: z.string().min(1), done: z.boolean() }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const patch = {
      status: data.done ? "concluida" : "em_andamento",
      completed_at: data.done ? new Date().toISOString() : null,
    };
    const existing = await base44.entities.LessonProgress.filter({ lesson_id: data.lessonId }, { limit: 1 });
    const record = existing.items[0];

    if (record) {
      await base44.entities.LessonProgress.update(record.id, patch);
      return { status: patch.status };
    }

    await base44.entities.LessonProgress.create({
      lesson_id: data.lessonId,
      track_id: data.trackId,
      ...patch,
    });
    return { status: patch.status };
  });

/* ---------------- Prática guiada ---------------- */

export const listExercises = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ trackId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const [track, page] = await Promise.all([
      base44.entities.Track.get(data.trackId).catch((error) => {
        if (error?.status === 404) return null;
        throw error;
      }),
      base44.entities.Exercise.filter({ track_id: data.trackId }, { sort: "order", limit: 100 }),
    ]);
    if (!track) return null;
    return { track, exercises: page.items };
  });

/* ---------------- Simulados cronometrados ---------------- */

export const listQuizzes = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const [quizzes, questions, attempts, tracks] = await Promise.all([
      base44.entities.Quiz.list("order", 50),
      base44.entities.QuizQuestion.list("order", 500),
      base44.entities.QuizAttempt.list("-finished_at", 200),
      base44.entities.Track.list("order", 50),
    ]);
    const trackNames = new Map(tracks.map((track) => [track.id, track.title]));

    return quizzes.map((quiz) => {
      const own = attempts.filter((attempt) => attempt.quiz_id === quiz.id);
      return {
        ...quiz,
        track_title: quiz.track_id ? (trackNames.get(quiz.track_id) ?? null) : null,
        question_count: questions.filter((question) => question.quiz_id === quiz.id).length,
        attempts_count: own.length,
        best_score: own.length ? Math.max(...own.map((attempt) => attempt.score)) : null,
      };
    });
  });

export const getQuiz = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const quiz = await base44.entities.Quiz.get(data.id).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!quiz) return null;

    const page = await base44.entities.QuizQuestion.filter({ quiz_id: quiz.id }, { sort: "order", limit: 100 });
    const questions = page.items.map(({ id, statement, option_a, option_b, option_c, option_d }) => ({
      id,
      statement,
      option_a,
      option_b,
      option_c,
      option_d,
    }));

    return { quiz, questions };
  });

export const submitQuiz = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      quizId: z.string().min(1),
      answers: z.record(z.string(), z.string()),
      durationSec: z.number().int().min(0).max(36000),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const quiz = await base44.entities.Quiz.get(data.quizId);
    const page = await base44.entities.QuizQuestion.filter({ quiz_id: quiz.id }, { sort: "order", limit: 100 });

    const results = page.items.map((question) => {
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

    const total = results.length;
    const correct_count = results.filter((item) => item.ok).length;
    const score = total ? Math.round((correct_count / total) * 100) : 0;

    await base44.entities.QuizAttempt.create({
      quiz_id: quiz.id,
      score,
      correct_count,
      total,
      duration_sec: data.durationSec,
      finished_at: new Date().toISOString(),
    });

    return { score, correct_count, total, duration_sec: data.durationSec, results };
  });

// Tentativas do próprio aluno, para exportação (administradores também recebem só as suas).
export const listMyAttempts = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const [page, quizzes, tracks] = await Promise.all([
      base44.entities.QuizAttempt.filter({ created_by_id: context.user.id }, { sort: "-finished_at", limit: 500 }),
      base44.entities.Quiz.list("order", 200),
      base44.entities.Track.list("order", 50),
    ]);
    const quizById = new Map(quizzes.map((quiz) => [quiz.id, quiz]));
    const trackNames = new Map(tracks.map((track) => [track.id, track.title]));

    return page.items.map((attempt) => {
      const quiz = quizById.get(attempt.quiz_id);
      return {
        quiz_title: quiz?.title ?? "Simulado",
        track_title: trackNames.get(quiz?.track_id) ?? "",
        score: attempt.score,
        correct_count: attempt.correct_count,
        total: attempt.total,
        duration_sec: attempt.duration_sec ?? 0,
        finished_at: attempt.finished_at ?? null,
      };
    });
  });

/* ---------------- Notificações ---------------- */

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export const listNotifications = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const [tracks, lessons, progress, quizzes, attempts] = await Promise.all([
      base44.entities.Track.list("order", 50),
      base44.entities.Lesson.list("order", 500),
      base44.entities.LessonProgress.list("-updated_date", 500),
      base44.entities.Quiz.list("order", 50),
      base44.entities.QuizAttempt.list("-finished_at", 50),
    ]);

    const done = new Set(progress.filter((row) => row.status === "concluida").map((row) => row.lesson_id));
    const started = new Set(progress.map((row) => row.track_id));
    const items = [];

    tracks.forEach((track) => {
      if (!started.has(track.id)) return;
      const own = lessons.filter((lesson) => lesson.track_id === track.id);
      const remaining = own.filter((lesson) => !done.has(lesson.id));
      if (!remaining.length) {
        items.push({
          id: `concluida-${track.id}`,
          kind: "done",
          title: "Trilha concluída",
          detail: `${track.title} · revise a trilha ou refaça os exercícios`,
          to: "/cursos/$trackId",
          params: { trackId: track.id },
        });
        return;
      }
      items.push({
        // Inclui a aula: apagar este aviso não esconde o da próxima.
        id: `aula-${track.id}-${remaining[0].id}`,
        kind: "lesson",
        title: `Continuar ${track.title}`,
        detail: `${plural(remaining.length, "aula restante", "aulas restantes")} · próxima: ${remaining[0].title}`,
        to: "/cursos/$trackId/$lessonId",
        params: { trackId: track.id, lessonId: remaining[0].id },
      });
    });

    const titles = new Map(quizzes.map((quiz) => [quiz.id, quiz.title]));
    const tried = new Set(attempts.map((attempt) => attempt.quiz_id));
    quizzes.forEach((quiz) => {
      if (tried.has(quiz.id)) return;
      items.push({
        id: `simulado-${quiz.id}`,
        kind: "quiz",
        title: "Simulado pendente",
        detail: `${quiz.title} · ${quiz.duration_min} min`,
        to: "/cursos/simulados/$quizId",
        params: { quizId: quiz.id },
      });
    });

    const last = attempts[0];
    if (last && titles.has(last.quiz_id)) {
      items.push({
        id: `resultado-${last.id}`,
        kind: "result",
        title: "Seu último simulado",
        detail: `${last.score}% de acerto em ${titles.get(last.quiz_id)}`,
        to: "/cursos/simulados/$quizId",
        params: { quizId: last.quiz_id },
      });
    }

    const dismissed = new Set(context.user.dismissed_notifications ?? []);
    const visible = items.filter((item) => !dismissed.has(item.id));

    return {
      items: visible.slice(0, 8),
      ids: visible.map((item) => item.id),
      pending: visible.filter((item) => item.kind === "lesson" || item.kind === "quiz").length,
    };
  });

export const dismissNotifications = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ ids: z.array(z.string().max(120)).min(1).max(200) }))
  .handler(async ({ data, context }) => {
    const all = new Set([...(context.user.dismissed_notifications ?? []), ...data.ids]);
    await context.getBase44().auth.updateMe({ dismissed_notifications: [...all].slice(-500) });
    return { ok: true };
  });

/* ---------------- Painel (Início) ---------------- */

export const getDashboard = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    // Só os registros do próprio aluno, senão as metas de um administrador somariam os de todos.
    const mine = { created_by_id: context.user.id };
    const [tracks, lessons, { items: progress }, quizzes, { items: attempts }, books, { items: sessions }] = await Promise.all([
      base44.entities.Track.list("order", 50),
      base44.entities.Lesson.list("order", 500),
      base44.entities.LessonProgress.filter(mine, { sort: "-updated_date", limit: 500 }),
      base44.entities.Quiz.list("order", 50),
      base44.entities.QuizAttempt.filter(mine, { sort: "-finished_at", limit: 100 }),
      base44.entities.Book.list("shelf_order", 50),
      base44.entities.StudySession.filter(mine, { sort: "-date", limit: 120 }),
    ]);

    const statusById = new Map(progress.map((row) => [row.lesson_id, row.status]));
    const done = (lessonId) => statusById.get(lessonId) === "concluida";
    const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));

    const activity = [];
    progress.forEach((row) => {
      if (row.status !== "concluida") return;
      const at = row.completed_at || row.updated_date;
      if (!at) return;
      activity.push({ at, minutes: lessonById.get(row.lesson_id)?.duration_min ?? 0, lesson: true });
    });
    attempts.forEach((attempt) => {
      if (!attempt.finished_at) return;
      activity.push({ at: attempt.finished_at, minutes: Math.round((attempt.duration_sec || 0) / 60) });
    });

    const courses = tracks.map((track) => {
      const own = lessons.filter((lesson) => lesson.track_id === track.id);
      const completed = own.filter((lesson) => done(lesson.id)).length;
      const next = own.find((lesson) => !done(lesson.id)) ?? null;
      const last = progress
        .filter((row) => row.track_id === track.id)
        .map((row) => row.updated_date)
        .sort()
        .pop();

      return {
        id: track.id,
        title: track.title,
        level: track.level,
        total: own.length,
        completed,
        progress: own.length ? Math.round((completed / own.length) * 100) : 0,
        next: next ? { id: next.id, title: next.title, duration_min: next.duration_min ?? null } : null,
        last_activity: last ?? null,
      };
    });

    const running = courses
      .filter((course) => course.completed > 0 && course.progress < 100)
      .sort((a, b) => String(b.last_activity).localeCompare(String(a.last_activity)));
    const active = running[0] ?? courses.find((course) => course.progress < 100) ?? null;

    const scores = attempts.map((attempt) => attempt.score).filter((score) => typeof score === "number");
    const book = books[0] ?? null;

    return {
      totals: {
        lessons_done: progress.filter((row) => row.status === "concluida").length,
        lessons_total: lessons.length,
        avg_score: scores.length ? Math.round(scores.reduce((total, score) => total + score, 0) / scores.length) : null,
        best_score: scores.length ? Math.max(...scores) : null,
        attempts: attempts.length,
        quizzes_pending: quizzes.filter((quiz) => !attempts.some((attempt) => attempt.quiz_id === quiz.id)).length,
      },
      active,
      activity: [
        ...activity.sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 60),
        ...sessionActivity(sessions),
      ],
      reading: book
        ? {
            id: book.id,
            title: book.title,
            author: book.author,
            shelf: book.shelf,
            level: book.level ?? null,
            cover_style: book.cover_style ?? "noir",
          }
        : null,
    };
  });

/* ---------------- Estatísticas do perfil ---------------- */

export const getStudyStats = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    // Só os registros do próprio aluno: administradores enxergam os de todos.
    const own = { created_by_id: context.user.id };
    const [tracks, lessons, { items: progress }, quizzes, { items: attempts }, { items: sessions }] = await Promise.all([
      base44.entities.Track.list("order", 50),
      base44.entities.Lesson.list("order", 500),
      base44.entities.LessonProgress.filter(own, { sort: "-updated_date", limit: 500 }),
      base44.entities.Quiz.list("order", 50),
      base44.entities.QuizAttempt.filter(own, { sort: "-finished_at", limit: 200 }),
      base44.entities.StudySession.filter(own, { sort: "-date", limit: 400 }),
    ]);

    const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
    const quizById = new Map(quizzes.map((quiz) => [quiz.id, quiz]));
    const trackById = new Map(tracks.map((track) => [track.id, track]));
    const completed = progress.filter((row) => row.status === "concluida");

    // Pontos de atividade: aula concluída ou simulado finalizado.
    const activity = [];
    completed.forEach((row) => {
      const lesson = lessonById.get(row.lesson_id);
      if (!lesson) return;
      activity.push({
        at: row.completed_at || row.updated_date,
        minutes: lesson.duration_min || 0,
        track_id: lesson.track_id,
        lesson: true,
      });
    });
    attempts.forEach((attempt) => {
      if (!attempt.finished_at) return;
      activity.push({
        at: attempt.finished_at,
        minutes: Math.round((attempt.duration_sec || 0) / 60),
        track_id: quizById.get(attempt.quiz_id)?.track_id ?? null,
      });
    });

    activity.push(...sessionActivity(sessions));

    const trackRows = tracks.map((track) => {
      const own = lessons.filter((lesson) => lesson.track_id === track.id);
      const doneIds = new Set(
        completed.filter((row) => row.track_id === track.id).map((row) => row.lesson_id),
      );
      const doneCount = own.filter((lesson) => doneIds.has(lesson.id)).length;
      const minutes = activity
        .filter((item) => item.track_id === track.id)
        .reduce((total, item) => total + (item.minutes || 0), 0);

      return {
        id: track.id,
        title: track.title,
        level: track.level,
        total: own.length,
        completed: doneCount,
        progress: own.length ? Math.round((doneCount / own.length) * 100) : 0,
        minutes,
      };
    });

    const scores = attempts.map((attempt) => attempt.score).filter((score) => typeof score === "number");

    // Histórico de simulados em ordem decrescente de nota, para o relatório em PDF.
    const attemptRows = attempts
      .filter((attempt) => attempt.finished_at)
      .map((attempt) => {
        const quiz = quizById.get(attempt.quiz_id);
        return {
          id: attempt.id,
          quiz_title: quiz?.title ?? "Simulado",
          track_title: quiz?.track_id ? (trackById.get(quiz.track_id)?.title ?? null) : null,
          score: attempt.score,
          correct_count: attempt.correct_count ?? 0,
          total: attempt.total ?? 0,
          finished_at: attempt.finished_at,
        };
      })
      .sort((a, b) => b.score - a.score || String(b.finished_at).localeCompare(String(a.finished_at)))
      .slice(0, 60);

    return {
      tracks: trackRows.sort((a, b) => b.progress - a.progress),
      activity,
      attempts: attemptRows,
      totals: {
        minutes: activity.reduce((total, item) => total + (item.minutes || 0), 0),
        lessons_done: completed.length,
        lessons_total: lessons.length,
        attempts: attempts.length,
        avg_score: scores.length ? Math.round(scores.reduce((total, score) => total + score, 0) / scores.length) : null,
      },
    };
  });

/* ---------------- Ranking geral ---------------- */

export const getRanking = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44();
    const admin = base44.asServiceRole;
    const [users, attempts, progress, lessons] = await Promise.all([
      admin.entities.User.list("-created_date", 500),
      admin.entities.QuizAttempt.list("-finished_at", 2000),
      admin.entities.LessonProgress.list("-updated_date", 2000),
      admin.entities.Lesson.list("order", 500),
    ]);

    const lessonsByTrack = new Map();
    lessons.forEach((lesson) => {
      const ids = lessonsByTrack.get(lesson.track_id) ?? [];
      ids.push(lesson.id);
      lessonsByTrack.set(lesson.track_id, ids);
    });

    const doneByUser = new Map();
    progress.forEach((row) => {
      if (row.status !== "concluida") return;
      const done = doneByUser.get(row.created_by_id) ?? new Set();
      done.add(row.lesson_id);
      doneByUser.set(row.created_by_id, done);
    });

    const scoresByUser = new Map();
    attempts.forEach((attempt) => {
      if (typeof attempt.score !== "number") return;
      const scores = scoresByUser.get(attempt.created_by_id) ?? [];
      scores.push(attempt.score);
      scoresByUser.set(attempt.created_by_id, scores);
    });

    const rows = users.map((user) => {
      const done = doneByUser.get(user.id) ?? new Set();
      const scores = scoresByUser.get(user.id) ?? [];
      const tracksCompleted = [...lessonsByTrack.values()].filter(
        (ids) => ids.length && ids.every((id) => done.has(id)),
      ).length;

      return {
        id: user.id,
        name: (user.full_name || "Estudante").trim(),
        tracks_completed: tracksCompleted,
        lessons_done: done.size,
        best_score: scores.length ? Math.max(...scores) : null,
        active: done.size > 0 || scores.length > 0,
        is_me: user.id === context.user.id,
      };
    });

    const ranked = rows
      .filter((row) => row.active)
      .sort(
        (a, b) =>
          b.tracks_completed - a.tracks_completed ||
          (b.best_score ?? -1) - (a.best_score ?? -1) ||
          b.lessons_done - a.lessons_done,
      )
      .map((row, index) => ({ ...row, position: index + 1 }));

    const me = ranked.find((row) => row.is_me) ?? { ...rows.find((row) => row.is_me), position: null };

    return { entries: ranked.slice(0, 10), me, total: ranked.length };
  });