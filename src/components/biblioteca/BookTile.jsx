import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import BookCover from "@/components/biblioteca/BookCover";

export default function BookTile({ book }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="flex w-[112px] shrink-0 snap-start flex-col lg:w-auto">
      <Link to="/biblioteca/$bookId" params={{ bookId: book.id }} className="block">
        <BookCover
          title={book.title}
          author={book.author}
          style={book.cover_style}
          pages={book.pages}
          summary={book.summary}
          flipped={flipped}
          compact
        />
        <p className="mt-3.5 line-clamp-2 font-heading text-[12px] font-bold leading-snug tracking-[-0.01em] text-ink">
          {book.title}
        </p>
        <p className="mt-0.5 truncate text-[10.5px] text-ink-muted">{book.author}</p>
      </Link>
      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        aria-pressed={flipped}
        aria-label={`Virar o livro ${book.title}`}
        className="mt-auto inline-flex min-h-[40px] items-center gap-1.5 self-start text-[11px] font-semibold text-ink-soft transition-colors hover:text-ink"
      >
        <RefreshCw className="h-3 w-3" strokeWidth={2.2} />
        {flipped ? "Ver capa" : "Ver verso"}
      </button>
    </div>
  );
}