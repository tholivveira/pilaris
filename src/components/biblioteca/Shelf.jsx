import BookTile from "@/components/biblioteca/BookTile";

/** Seção da estante: placa com a categoria e tantas prateleiras quantas os livros pedirem. */
export default function Shelf({ name, books, reading }) {
  return (
    <section>
      <div className="bookcase-plate flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.02em] text-ink">{name}</h2>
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