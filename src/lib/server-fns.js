import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

// Acervo da Biblioteca: estantes ordenadas por shelf_order.
export const listBooks = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ q: z.string().max(80).optional() }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const q = (data?.q ?? "").trim();
    if (!q) return base44.entities.Book.list("shelf_order", 200);

    const page = await base44.entities.Book.filter(
      {
        $or: [
          { title: { $regex: q, $options: "i" } },
          { author: { $regex: q, $options: "i" } },
          { shelf: { $regex: q, $options: "i" } },
        ],
      },
      { limit: 60 },
    );
    return page.items;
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

    const [lessonsPage, progressPage] = await Promise.all([
      base44.entities.Lesson.filter({ track_id: track.id }, { sort: "order", limit: 200 }),
      base44.entities.LessonProgress.filter({ track_id: track.id }, { limit: 200 }),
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