import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import BookCover from "@/components/biblioteca/BookCover";

export default function ShelfPickCard({ book }) {
  if (!book) return null;

  return (
    <GlassCard
      as={Link}
      to="/biblioteca/$bookId"
      params={{ bookId: book.id }}
      className="flex gap-3.5 p-3.5 transition-transform duration-200 hover:scale-[1.01]"
    >
      <BookCover
        title={book.title}
        author={book.author}
        style={book.cover_style}
        compact
        className="w-[64px] shrink-0"
      />

      <div className="min-w-0 flex-1 py-0.5">
        <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-ink-muted">{book.shelf}</p>
        <h3 className="mt-1.5 truncate font-heading text-[15.5px] font-extrabold tracking-[-0.02em] text-ink">
          {book.title}
        </h3>
        <p className="truncate text-[12.5px] text-ink-muted">{book.author}</p>
        <span className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand">
          Abrir na biblioteca
          <ArrowRight className="h-3 w-3" strokeWidth={2.2} />
        </span>
      </div>
    </GlassCard>
  );
}