import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const TaskInput = z.object({
  title: z.string().trim().min(1).max(120),
  date: day,
  start: z.string().regex(/^(\d{2}:\d{2})?$/),
  minutes: z.number().int().min(5).max(720),
  track_id: z.string().max(64),
  done: z.boolean(),
});

// Só as atividades do próprio aluno: administradores enxergam as de todos.
export const listTasks = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ from: day, to: day }))
  .handler(async ({ data, context }) => {
    const page = await context
      .getBase44()
      .entities.StudyTask.filter(
        { created_by_id: context.user.id, date: { $gte: data.from, $lte: data.to } },
        { sort: "date", limit: 200 },
      );
    // Sem horário vai para o fim do dia.
    return page.items.sort((a, b) => (a.start || "99").localeCompare(b.start || "99"));
  });

export const createTask = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(TaskInput)
  .handler(({ data, context }) => context.getBase44().entities.StudyTask.create(data));

export const updateTask = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(TaskInput.partial().extend({ id: z.string().min(1).max(64) }))
  .handler(({ data: { id, ...patch }, context }) => context.getBase44().entities.StudyTask.update(id, patch));

export const deleteTask = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.StudyTask.delete(data.id);
    return { ok: true };
  });

export const listTrackNames = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const tracks = await context.getBase44().entities.Track.list("order", 50);
    return tracks.map(({ id, title }) => ({ id, title }));
  });