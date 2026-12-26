import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bookmark, RefreshCw } from "lucide-react";
import BookCover from "@/components/biblioteca/BookCover";
import LevelMark from "@/components/biblioteca/LevelMark";

/** Livro em pé na prateleira, com a etiqueta na borda da tábua. */
export default function BookTile({ book, page }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="bookcase-slot">
      <Link to="/biblioteca/$bookId" params={{ bookId: book.id }} className="flex min-h-0 flex-1 flex-col items-center justify-end">
        <BookCover
          title={book.title}
          author={book.author}
          style={book.cover_style}
          pages={book.pages}
          summary={book.summary}
          flipped={flipped}
          className="bookcase-book"
          compact
        />
        <span className="bookcase-label mt-[14px] line-clamp-2 w-full px-1 pt-2.5 text-center font-heading text-[11.5px] font-bold leading-snug text-ink">
          {book.title}
        </span>
      </Link>
      <div className="flex h-9 items-center justify-center gap-2 text-[11px] font-semibold text-ink-soft">
        <LevelMark level={book.level} />
        {page ? (
          <span className="num inline-flex items-center gap-1 text-ink" title={`Você parou na página ${page}`}>
            <Bookmark className="h-3 w-3 fill-current" strokeWidth={2} />
            {page}
          </span>
        ) : null}
        <button
          type="button"
          onClick={() => setFlipped((value) => !value)}
          aria-pressed={flipped}
          aria-label={`Virar o livro ${book.title}`}
          className="inline-flex h-9 items-center gap-1 px-1 transition-colors hover:text-ink"
        >
          <RefreshCw className="h-3 w-3" strokeWidth={2.2} />
          {flipped ? "Capa" : "Verso"}
        </button>
      </div>
    </div>
  );
}