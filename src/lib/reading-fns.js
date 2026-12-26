import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

// Sempre só as marcações do próprio leitor: administradores enxergam as de todos.
const ownMark = async (context, bookId) => {
  const page = await context
    .getBase44()
    .entities.ReadingProgress.filter({ created_by_id: context.user.id, book_id: bookId }, { limit: 1 });
  return page.items[0] ?? null;
};

/** Página marcada em cada livro: { [bookId]: página }, da leitura mais recente para a mais antiga. */
export const listReading = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const page = await context
      .getBase44()
      .entities.ReadingProgress.filter({ created_by_id: context.user.id }, { sort: "-updated_date", limit: 500 });
    return Object.fromEntries(page.items.map((item) => [item.book_id, item.page]));
  });

export const getReading = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ bookId: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => (await ownMark(context, data.bookId))?.page ?? null);

/** Marca a página atual; `page: null` apaga a marcação. */
export const setReading = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ bookId: z.string().min(1).max(64), page: z.number().int().min(1).max(20000).nullable() }))
  .handler(async ({ data, context }) => {
    const { ReadingProgress } = context.getBase44().entities;
    const mark = await ownMark(context, data.bookId);
    if (data.page === null) {
      if (mark) await ReadingProgress.delete(mark.id);
    } else if (mark) {
      await ReadingProgress.update(mark.id, { page: data.page });
    } else {
      await ReadingProgress.create({ book_id: data.bookId, page: data.page });
    }
    return { page: data.page };
  });