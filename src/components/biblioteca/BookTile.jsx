import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bookmark, BookOpen, RefreshCw } from "lucide-react";
import BookCover from "@/components/biblioteca/BookCover";
import LevelMark from "@/components/biblioteca/LevelMark";

const details = (book) => [book.year, book.pages ? `${book.pages} pág.` : null].filter(Boolean).join(" · ");

/** Livro em pé na prateleira, com a etiqueta na borda da tábua. */
export default function BookTile({ book, page, index = 0 }) {
  const [flipped, setFlipped] = useState(false);
  const info = details(book);

  return (
    <div className="bookcase-slot rise" style={{ animationDelay: `${Math.min(index, 10) * 40}ms` }}>
      <Link
        to="/biblioteca/$bookId"
        params={{ bookId: book.id }}
        className="group flex min-h-0 flex-1 flex-col items-center justify-end"
      >
        <div className="relative w-full transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.02]">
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
          {/* Mais informações ao passar o cursor: resumo e temas do livro. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden flex-col justify-between rounded-[4px] bg-ink/92 p-2.5 text-surface-solid opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 sm:flex"
          >
            <p className="line-clamp-[6] text-[9.5px] leading-[1.5]">{book.summary}</p>
            <div>
              {book.topics?.length ? (
                <p className="line-clamp-2 text-[8px] font-semibold uppercase leading-relaxed tracking-[0.1em] opacity-75">
                  {book.topics.slice(0, 3).join(" · ")}
                </p>
              ) : null}
              <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-surface-solid/15 px-2 py-1 text-[8.5px] font-bold uppercase tracking-[0.14em]">
                <BookOpen className="h-2.5 w-2.5" strokeWidth={2.4} />
                Abrir
              </p>
            </div>
          </div>
        </div>

        <span className="bookcase-label mt-3 flex w-full flex-col items-center gap-0.5 px-1 pt-1.5 text-center">
          <span className="line-clamp-2 font-heading text-[11.5px] font-bold leading-snug text-ink">{book.title}</span>
          <span className="line-clamp-1 text-[10px] leading-tight text-ink-muted">{book.author}</span>
          {info ? <span className="num text-[9.5px] leading-tight text-ink-muted/80">{info}</span> : null}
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