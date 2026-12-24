import { ChevronLeft, ChevronRight } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import { SPREADS, bookPages } from "@/lib/book-pages";

const asText = ({ heading, paragraphs = [], rows = [] }) =>
  [heading, ...paragraphs, ...rows.map((row) => row.join(": "))].join(". ");

/** Vira as páginas e deixa o texto da abertura atual disponível para leitores de tela. */
export default function PageTurner({ book, spread, onSpread }) {
  const visible = bookPages(book).slice(Math.max(0, spread * 2 - 1), spread * 2 + 1);

  return (
    <div className="mt-2 flex items-center justify-center gap-2">
      <GlassButton variant="glass" size="icon" aria-label="Página anterior" disabled={spread === 0} onClick={() => onSpread(spread - 1)}>
        <ChevronLeft className="h-4 w-4" strokeWidth={2} />
      </GlassButton>
      <select
        aria-label="Ir para a página"
        value={spread}
        onChange={(event) => onSpread(Number(event.target.value))}
        className="h-11 min-w-[180px] rounded-full border border-ink/15 bg-surface-solid px-4 text-center text-[13px] font-semibold text-ink"
      >
        {SPREADS.map((label, index) => (
          <option key={label} value={index}>{label}</option>
        ))}
      </select>
      <GlassButton variant="glass" size="icon" aria-label="Próxima página" disabled={spread === SPREADS.length - 1} onClick={() => onSpread(spread + 1)}>
        <ChevronRight className="h-4 w-4" strokeWidth={2} />
      </GlassButton>
      <p className="sr-only" aria-live="polite">{visible.map(asText).join(" ")}</p>
    </div>
  );
}