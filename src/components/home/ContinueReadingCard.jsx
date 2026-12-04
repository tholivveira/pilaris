import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import ProgressBar from "@/components/glass/ProgressBar";

export default function ContinueReadingCard({ book }) {
  const progress = Math.round((book.page / book.totalPages) * 100);

  return (
    <GlassCard as={Link} to="/biblioteca" className="flex gap-3.5 p-3.5 transition-transform duration-200 hover:scale-[1.01]">
      <div
        className="relative flex h-[92px] w-[64px] shrink-0 items-center justify-center overflow-hidden rounded-[12px] p-1.5 text-center"
        style={{
          background: "linear-gradient(150deg, hsl(var(--brand)), hsl(var(--brand) / 0.86) 58%, hsl(var(--brand2) / 0.6))",
        }}
      >
        <div aria-hidden="true" className="absolute inset-y-0 left-1.5 w-px bg-brand-ink/25" />
        <p className="font-serif text-[9.5px] font-semibold leading-tight text-brand-ink">{book.title}</p>
      </div>

      <div className="min-w-0 flex-1 py-0.5">
        <div className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.16em] text-ink-muted">
          {book.category}
          <span className="text-ink-muted/60">·</span>
          <span className="flex items-center gap-1 text-brand">
            <BookOpen className="h-3 w-3" strokeWidth={2} /> Lendo
          </span>
        </div>
        <h3 className="mt-1.5 truncate font-heading text-[15.5px] font-extrabold tracking-[-0.02em] text-ink">{book.title}</h3>
        <p className="truncate text-[12.5px] text-ink-muted">{book.author}</p>
        <ProgressBar value={progress} className="mt-3" />
        <p className="num mt-1.5 text-[10.5px] text-ink-muted">
          p. {book.page} de {book.totalPages}
        </p>
      </div>
    </GlassCard>
  );
}