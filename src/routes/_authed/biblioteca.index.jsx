import { createFileRoute } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import Shelf from "@/components/biblioteca/Shelf";
import BookSearch from "@/components/biblioteca/BookSearch";
import { listReading } from "@/lib/reading-fns";
import { listBooks } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/biblioteca/")({
  validateSearch: (search) => ({ q: typeof search.q === "string" && search.q ? search.q : undefined }),
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: ({ deps }) => Promise.all([listBooks({ data: { q: deps.q } }), listReading()]),
  head: () => ({
    meta: [
      { title: "Biblioteca · Pilaris" },
      { name: "description", content: "Livros técnicos de Engenharia Civil organizados em estantes." },
    ],
  }),
  component: BibliotecaPage,
});

function groupByShelf(books) {
  const map = new Map();
  for (const book of books) {
    if (!map.has(book.shelf)) map.set(book.shelf, []);
    map.get(book.shelf).push(book);
  }
  return [...map.entries()].map(([name, items]) => ({ name, books: items }));
}

function BibliotecaPage() {
  const [books, reading] = Route.useLoaderData();
  const { q } = Route.useSearch();
  const shelves = groupByShelf(books);

  return (
    <div className="space-y-5">
      <GlassCard radius="lg" className="p-6 sm:p-7">
        <p className="eyebrow">Acervo técnico</p>
        <h1 className="display-title mt-3 text-[30px] text-ink sm:text-[34px]">Biblioteca</h1>
        <p className="mt-2 max-w-[48ch] text-[13.5px] leading-relaxed text-ink-soft">
          {books.length} títulos de Engenharia Civil em estantes, das bases matemáticas às normas técnicas.
        </p>
        <div className="mt-5">
          <BookSearch value={q} />
        </div>
      </GlassCard>

      {q ? (
        <p className="px-1 text-[12px] text-ink-muted">
          {books.length} resultado(s) para “{q}”
        </p>
      ) : null}

      {books.length ? (
        <div className="bookcase rise">
          {shelves.map((shelf) => (
            <Shelf key={shelf.name} name={shelf.name} books={shelf.books} reading={reading} />
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-[13px] text-ink-muted">
          {q ? "Nenhum livro encontrado. Tente outro título, autor ou estante." : "Nenhum livro cadastrado ainda."}
        </p>
      )}
    </div>
  );
}