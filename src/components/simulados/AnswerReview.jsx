import { useState } from "react";
import { Check, X } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import Segmented from "@/components/laboratorio/Segmented";
import { cn } from "@/lib/utils";

/** Correção comentada, com filtro para rever só os erros. */
export default function AnswerReview({ results, questions }) {
  const wrong = results.filter((item) => !item.ok).length;
  const [view, setView] = useState("all");
  const byId = new Map(questions.map((question) => [question.id, question]));
  const answer = (id, letter) => (letter ? `${letter}) ${byId.get(id)[`option_${letter.toLowerCase()}`]}` : "em branco");
  const items = results.map((item, i) => ({ ...item, number: i + 1 })).filter((item) => view === "all" || !item.ok);

  return (
    <GlassCard radius="lg" className="p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-[18px] font-extrabold tracking-[-0.02em] text-ink">Correção comentada</h2>
        {wrong && wrong < results.length ? (
          <Segmented
            options={[{ id: "all", label: "Todas" }, { id: "wrong", label: `Só os erros (${wrong})` }]}
            value={view}
            onChange={setView}
          />
        ) : null}
      </div>
      <ol className="mt-5 space-y-5">
        {items.map((item) => (
          <li key={item.id} className="flex items-start gap-3 border-t border-ink/10 pt-5 first:border-0 first:pt-0">
            <span
              role="img"
              aria-label={item.ok ? "Acerto" : "Erro"}
              className={cn(
                "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                item.ok ? "bg-ink text-brand-ink" : "border border-ink/35 text-ink-soft",
              )}
            >
              {item.ok ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <X className="h-3.5 w-3.5" strokeWidth={3} />}
            </span>
            <div className="min-w-0 text-[13.5px] leading-relaxed">
              <p className="font-semibold text-ink">
                {item.number}. {item.statement}
              </p>
              {item.ok ? null : <p className="mt-1.5 text-ink-muted">Sua resposta: {answer(item.id, item.chosen)}</p>}
              <p className="mt-1 text-ink-soft">Correta: {answer(item.id, item.correct)}</p>
              {item.explanation ? <p className="mt-1.5 text-ink-muted">{item.explanation}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </GlassCard>
  );
}