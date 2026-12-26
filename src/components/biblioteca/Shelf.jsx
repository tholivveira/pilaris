import BookTile from "@/components/biblioteca/BookTile";
import { shelfInfo } from "@/lib/shelves";

/** Estante de uma categoria: placa com o tema e tantas prateleiras quantas os livros pedirem. */
export default function Shelf({ name, books, reading }) {
  const { icon: Icon, hint } = shelfInfo(name);

  return (
    <section className="bookcase">
      <div className="bookcase-plate flex items-center gap-3 px-4 py-3 sm:px-5">
        <Icon className="h-5 w-5 shrink-0 text-ink-soft" strokeWidth={1.8} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-[15.5px] font-extrabold leading-tight tracking-[-0.02em] text-ink">{name}</h2>
          {hint ? <p className="mt-0.5 text-[12px] text-ink-muted">{hint}</p> : null}
        </div>
        <p className="num shrink-0 text-[11.5px] text-ink-muted">
          {books.length} {books.length === 1 ? "livro" : "livros"}
        </p>
      </div>
      <div className="bookcase-shelves px-2 sm:px-4">
        {books.map((book) => (
          <BookTile key={book.id} book={book} page={reading[book.id]} />
        ))}
      </div>
    </section>
  );
}