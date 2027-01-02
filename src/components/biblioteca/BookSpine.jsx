import { Link } from "@tanstack/react-router";
import LevelMark from "@/components/biblioteca/LevelMark";
import { coverOf } from "@/lib/book-covers";

/** Altura estável por livro, para a fileira não ficar toda igual. */
const heightOf = (title) => 84 + ([...title].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 5) * 4;

/** Livro visto pela lombada: a espessura acompanha o número de páginas. */
export default function BookSpine({ book, page, index = 0 }) {
  const cover = coverOf(book.cover_style);
  const width = Math.min(64, Math.max(36, Math.round((book.pages || 420) / 14)));

  return (
    <div className="bookcase-spine-slot rise" style={{ animationDelay: `${Math.min(index, 12) * 35}ms` }}>
      <Link
        to="/biblioteca/$bookId"
        params={{ bookId: book.id }}
        title={`${book.title}, ${book.author}`}
        className="relative flex flex-col items-center gap-2 rounded-t-[3px] py-3 shadow-[4px_0_8px_-3px_rgba(0,0,0,0.7)] transition-transform duration-300 hover:-translate-y-2 focus-visible:-translate-y-2"
        style={{
          width,
          height: `${heightOf(book.title)}%`,
          color: cover.ink,
          backgroundImage: `linear-gradient(90deg, rgba(0,0,0,0.38), rgba(255,255,255,0.16) 28%, transparent 58%, rgba(0,0,0,0.34)), linear-gradient(${cover.from}, ${cover.to})`,
        }}
      >
        {page ? <span aria-label={`Marcado na página ${page}`} role="img" className="absolute right-1.5 top-0 h-5 w-2 bg-brand2 [clip-path:polygon(0_0,100%_0,100%_100%,50%_75%,0_100%)]" /> : null}
        <span aria-hidden="true" className="h-px w-3/5 shrink-0 bg-current opacity-40" />
        <span className="line-clamp-2 min-h-0 flex-1 font-serif text-[12.5px] font-semibold leading-[1.15] [writing-mode:vertical-rl]">
          {book.title}
        </span>
        <span aria-hidden="true" className="h-px w-3/5 shrink-0 bg-current opacity-40" />
        <LevelMark level={book.level} className="shrink-0" />
      </Link>
    </div>
  );
}