import { Link } from "@tanstack/react-router";
import BookCover from "@/components/biblioteca/BookCover";
import GlassCard from "@/components/glass/GlassCard";
import ProgressBar from "@/components/glass/ProgressBar";

/** Últimos livros com página marcada e ainda não terminados. */
export default function ContinueReading({ books, reading }) {
  const byId = new Map(books.map((book) => [book.id, book]));
  const open = Object.entries(reading)
    .map(([id, page]) => ({ book: byId.get(id), page }))
    .filter(({ book, page }) => book?.pages && page < book.pages)
    .slice(0, 3);
  if (!open.length) return null;

  return (
    <section>
      <h2 className="mb-3 px-1 font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Continue lendo</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {open.map(({ book, page }) => (
          <GlassCard key={book.id} as={Link} to="/biblioteca/$bookId" params={{ bookId: book.id }} className="flex items-center gap-4 p-4 pl-5">
            <BookCover title={book.title} author={book.author} style={book.cover_style} pages={book.pages} className="w-[58px] shrink-0" compact />
            <span className="block min-w-0 flex-1">
              <span className="line-clamp-2 font-heading text-[13.5px] font-bold leading-snug text-ink">{book.title}</span>
              <span className="num mt-1 block text-[11.5px] text-ink-muted">
                Página {page} de {book.pages}
              </span>
              <ProgressBar value={Math.round((page / book.pages) * 100)} tone="accent" className="mt-2.5" />
            </span>
          </GlassCard>
        ))}
      </div>
    </section>
  );
}