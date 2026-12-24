import { Link } from "@tanstack/react-router";
import BookCover from "@/components/biblioteca/BookCover";

export default function BookTile({ book }) {
  return (
    <Link
      to="/biblioteca/$bookId"
      params={{ bookId: book.id }}
      className="group w-[104px] shrink-0 snap-start transition-transform duration-200 hover:-translate-y-0.5 lg:w-auto"
    >
      <BookCover title={book.title} author={book.author} style={book.cover_style} pages={book.pages} compact />
      <p className="mt-2.5 line-clamp-2 font-heading text-[12px] font-bold leading-snug tracking-[-0.01em] text-ink">
        {book.title}
      </p>
      <p className="mt-0.5 truncate text-[10.5px] text-ink-muted">{book.author}</p>
    </Link>
  );
}