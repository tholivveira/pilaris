import GlassCard from "@/components/glass/GlassCard";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"];

export default function QuestionCard({ question, index, total, chosen, onChoose }) {
  const options = LETTERS.map((letter) => ({
    letter,
    text: question[`option_${letter.toLowerCase()}`],
  }));

  return (
    <GlassCard radius="lg" className="p-5 sm:p-6">
      <p className="num text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted">
        Questão {index + 1} de {total}
      </p>
      <p className="mt-2.5 font-heading text-[15.5px] font-bold leading-snug text-ink">{question.statement}</p>

      <div className="mt-4 space-y-2">
        {options.map((option) => {
          const active = chosen === option.letter;
          return (
            <button
              key={option.letter}
              type="button"
              onClick={() => onChoose(option.letter)}
              className={cn(
                "flex w-full items-start gap-3 rounded-[16px] border px-3.5 py-3 text-left transition-colors duration-200",
                active ? "border-ink/50 bg-ink/10" : "border-ink/10 hover:bg-ink/5",
              )}
            >
              <span
                className={cn(
                  "num flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold",
                  active ? "border-transparent bg-brand text-brand-ink" : "border-ink/25 text-ink-muted",
                )}
              >
                {option.letter}
              </span>
              <span className="min-w-0 text-[13px] leading-relaxed text-ink-soft">{option.text}</span>
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
}