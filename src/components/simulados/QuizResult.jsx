import { Link } from "@tanstack/react-router";
import { Check, RotateCcw, X } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import { glassButton } from "@/components/glass/GlassButton";
import StatStrip from "@/components/glass/StatStrip";
import ExportButtons from "@/components/simulados/ExportButtons";
import { exportResultCsv, exportResultPdf, formatDuration } from "@/lib/quiz-export";
import { cn } from "@/lib/utils";

export default function QuizResult({ quiz, questions, result, onRestart }) {
  const exportResult = (format) =>
    format === "pdf" ? exportResultPdf({ quiz, result, questions }) : exportResultCsv({ quiz, result, questions });

  const stats = [
    { value: `${result.score}%`, label: "aproveitamento" },
    { value: `${result.correct_count}/${result.total}`, label: "acertos" },
    { value: formatDuration(result.duration_sec ?? 0), label: "tempo" },
  ];

  return (
    <div className="space-y-4">
      <GlassCard radius="lg" className="p-6 sm:p-7">
        <p className="eyebrow">Resultado</p>
        <h1 className="display-title mt-2 text-[26px] text-ink sm:text-[30px]">{quiz.title}</h1>
        <div className="mt-5 rounded-[18px] border border-ink/10 bg-ink/[0.04] py-3">
          <StatStrip stats={stats} />
        </div>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <GlassButton onClick={onRestart} className="w-full sm:w-auto">
            <RotateCcw className="h-4 w-4" strokeWidth={2.2} />
            Refazer simulado
          </GlassButton>
          <Link to="/cursos/simulados" className={cn(glassButton({ variant: "glass", size: "md" }), "w-full sm:w-auto")}>
            Voltar aos simulados
          </Link>
        </div>
        <div className="mt-4 border-t border-ink/10 pt-4">
          <ExportButtons onExport={exportResult} />
        </div>
      </GlassCard>

      <GlassCard radius="lg" className="p-5 sm:p-6">
        <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.02em] text-ink">Correção comentada</h2>
        <ul className="mt-3 space-y-4">
          {result.results.map((item, index) => (
            <li key={item.id} className="border-t border-ink/10 pt-4 first:border-0 first:pt-0">
              <div className="flex items-start gap-2.5">
                <span
                  className={cn(
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                    item.ok ? "bg-ink text-brand-ink" : "border border-ink/30 text-ink-muted",
                  )}
                >
                  {item.ok ? <Check className="h-3 w-3" strokeWidth={3} /> : <X className="h-3 w-3" strokeWidth={3} />}
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold leading-snug text-ink">
                    <span className="num mr-1.5 text-ink-muted">{index + 1}.</span>
                    {item.statement}
                  </p>
                  <p className="num mt-1.5 text-[10.5px] uppercase tracking-[0.14em] text-ink-muted">
                    Sua resposta: {item.chosen ?? "—"} · Correta: {item.correct}
                  </p>
                  {item.explanation ? (
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">{item.explanation}</p>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </GlassCard>
    </div>
  );
}