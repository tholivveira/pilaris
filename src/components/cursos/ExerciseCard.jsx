import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Check, ChevronDown } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";

export default function ExerciseCard({ exercise, index }) {
  const steps = exercise.steps ?? [];
  const [revealed, setRevealed] = useState(0);
  const done = steps.length > 0 && revealed >= steps.length;

  return (
    <GlassCard radius="lg" className="p-5 sm:p-6">
      <p className="num text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted">
        Exercício {String(index).padStart(2, "0")}
      </p>
      <h2 className="mt-2 font-heading text-[16.5px] font-extrabold leading-tight tracking-[-0.02em] text-ink">
        {exercise.title}
      </h2>

      <div className="lesson-prose mt-2">
        <ReactMarkdown>{exercise.statement}</ReactMarkdown>
      </div>

      {revealed > 0 ? (
        <ol className="mt-4 space-y-3">
          {steps.slice(0, revealed).map((step, stepIndex) => (
            <li key={stepIndex} className="flex gap-3">
              <span className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-ink/20 text-[11px] font-semibold text-ink-soft">
                {stepIndex + 1}
              </span>
              <div className="lesson-prose min-w-0 flex-1">
                <ReactMarkdown>{step}</ReactMarkdown>
              </div>
            </li>
          ))}
        </ol>
      ) : null}

      {done && exercise.answer ? (
        <div className="mt-4 rounded-[14px] border border-ink/15 bg-ink/[0.05] px-3.5 py-3">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-ink-muted">Resposta</p>
          <p className="mt-1 text-[13px] font-semibold text-ink">{exercise.answer}</p>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="num text-[10.5px] uppercase tracking-[0.14em] text-ink-muted">
          {revealed}/{steps.length} passos
        </p>
        {done ? (
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink">
            <Check className="h-4 w-4" strokeWidth={2.6} />
            Resolução completa
          </span>
        ) : (
          <GlassButton size="sm" onClick={() => setRevealed((value) => value + 1)}>
            {revealed === 0 ? "Começar resolução" : "Próximo passo"}
            <ChevronDown className="h-4 w-4" strokeWidth={2} />
          </GlassButton>
        )}
      </div>
    </GlassCard>
  );
}