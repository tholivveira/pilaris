import { cn } from "@/lib/utils";

/** Atalho para cada questão; as respondidas ficam preenchidas. */
export default function QuestionMap({ questions, answers, index, onPick }) {
  return (
    <div className="mt-4 flex flex-wrap gap-1.5 border-t border-ink/10 pt-4">
      {questions.map((question, i) => (
        <button
          key={question.id}
          type="button"
          onClick={() => onPick(i)}
          aria-label={`Questão ${i + 1}, ${answers[question.id] ? "respondida" : "em branco"}`}
          aria-current={i === index ? "true" : undefined}
          className={cn(
            "num h-10 w-10 rounded-[12px] border text-[12.5px] font-semibold transition-colors",
            i === index
              ? "border-transparent bg-brand text-brand-ink"
              : answers[question.id]
                ? "border-ink/30 bg-ink/15 text-ink"
                : "border-ink/15 text-ink-muted hover:bg-ink/5",
          )}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}