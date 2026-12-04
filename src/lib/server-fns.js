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