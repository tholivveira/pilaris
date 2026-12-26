import { Link } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import GlassButton, { glassButton } from "@/components/glass/GlassButton";
import GlassCard from "@/components/glass/GlassCard";
import AnswerReview from "@/components/simulados/AnswerReview";
import ExportButtons from "@/components/simulados/ExportButtons";
import GradeBar from "@/components/simulados/GradeBar";
import { grade } from "@/lib/quiz";
import { exportResultCsv, exportResultPdf, formatDuration } from "@/lib/quiz-export";

export default function QuizResult({ quiz, questions, result, onRestart }) {
  const { score, target, correct_count: correct, total } = result;
  const reached = correct * 10 >= total * target;
  const missing = Math.ceil((total * target) / 10) - correct;
  const exportResult = (format) =>
    format === "pdf" ? exportResultPdf({ quiz, result, questions }) : exportResultCsv({ quiz, result, questions });

  return (
    <div className="space-y-4">
      <GlassCard radius="lg" className="p-6 sm:p-8">
        <p className="text-[13px] font-semibold text-ink-muted">{quiz.title}</p>
        <h1 className="display-title mt-1 text-[26px] text-ink sm:text-[32px]">
          {reached ? `Você atingiu a média ${target}` : `Faltou pouco para a média ${target}`.replace(missing > 2 ? "Faltou pouco para" : "", missing > 2 ? "Ainda não chegou" : "").replace("chegou a média", "chegou à média")}
        </h1>
        <p className="num mt-5 text-[52px] font-semibold leading-none text-ink">{grade(score)}</p>
        <GradeBar score={score} target={target} className="mt-5" />
        <p className="mt-4 text-[13.5px] leading-relaxed text-ink-soft">
          {correct} de {total} certas em {formatDuration(result.duration_sec)}.
          {reached ? "" : ` ${missing === 1 ? "Mais 1 acerto bastava" : `Mais ${missing} acertos bastavam`} para a sua meta.`}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <GlassButton onClick={onRestart}>
            <RotateCcw className="h-4 w-4" strokeWidth={2.2} />
            Novo sorteio
          </GlassButton>
          <Link to="/cursos/simulados" className={glassButton({ variant: "glass", size: "md" })}>
            Voltar aos simulados
          </Link>
        </div>
        <div className="mt-5 border-t border-ink/10 pt-5">
          <ExportButtons onExport={exportResult} />
        </div>
      </GlassCard>

      <AnswerReview results={result.results} questions={questions} />
    </div>
  );
}