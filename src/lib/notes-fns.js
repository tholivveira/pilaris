import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const id = z.string().min(1).max(64);

/** Anotações do próprio aluno, de uma aula ou livro (`sourceId`) ou todas, com busca. */
export const listNotes = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ sourceId: id.optional(), q: z.string().max(80).optional(), cursor: z.string().max(500).optional() }))
  .handler(async ({ data, context }) => {
    const query = { created_by_id: context.user.id };
    if (data.sourceId) query.source_id = data.sourceId;
    const q = data.q?.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (q) query.$or = ["text", "quote", "source_title"].map((field) => ({ [field]: { $regex: q, $options: "i" } }));

    const page = await context.getBase44().entities.Note.filter(query, {
      sort: "-created_date",
      limit: data.sourceId ? 200 : 30,
      ...(data.cursor ? { cursor: data.cursor } : {}),
    });
    return { items: page.items, next: page.has_more ? page.next_cursor : null };
  });

export const createNote = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z
      .object({
        kind: z.enum(["aula", "livro"]),
        source_id: id,
        source_title: z.string().max(200),
        track_id: z.string().max(64).optional(),
        page: z.number().int().min(1).max(20000).optional(),
        quote: z.string().max(1500).optional(),
        text: z.string().trim().max(4000),
      })
      .refine((note) => note.text || note.quote),
  )
  .handler(({ data, context }) => context.getBase44().entities.Note.create(data));

export const updateNote = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id, text: z.string().trim().max(4000) }))
  .handler(({ data, context }) => context.getBase44().entities.Note.update(data.id, { text: data.text }));

export const deleteNote = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id }))
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.Note.delete(data.id);
    return { ok: true };
  });