import BookTile from "@/components/biblioteca/BookTile";

export default function Shelf({ name, books }) {
  return (
    <section className="rise">
      <div className="mb-3 flex items-end justify-between gap-3 px-1">
        <h2 className="font-heading text-[16px] font-extrabold tracking-[-0.02em] text-ink">{name}</h2>
        <p className="num text-[10px] uppercase tracking-[0.16em] text-ink-muted">{books.length} títulos</p>
      </div>

      <div className="-mx-1 flex snap-x gap-6 overflow-x-auto px-3 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-6 lg:gap-7 lg:overflow-visible">
        {books.map((book) => (
          <BookTile key={book.id} book={book} />
        ))}
      </div>

      <div
        aria-hidden="true"
        className="mt-3 h-[6px] rounded-full bg-gradient-to-b from-ink/25 via-ink/10 to-transparent"
      />
    </section>
  );
}