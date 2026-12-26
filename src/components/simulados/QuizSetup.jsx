import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Play } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import GlassCard from "@/components/glass/GlassCard";
import Segmented from "@/components/laboratorio/Segmented";
import { formatMinutes } from "@/lib/study-metrics";
import { MINUTES_PER_QUESTION, TARGETS, countOptions, grade } from "@/lib/quiz";

/** O aluno escolhe quantas questões quer e a média que pretende atingir. */
export default function QuizSetup({ quiz, available, average, attempts, pending, onStart }) {
  const options = countOptions(available);
  const [count, setCount] = useState((options.find(({ id }) => id === 10) ?? options[0])?.id);
  const [target, setTarget] = useState(7);
  const needed = Math.ceil((count * target) / 10);

  return (
    <div className="space-y-4">
      <Link
        to="/cursos/simulados"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-[13px] font-semibold text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2} />
        Simulados
      </Link>

      <GlassCard radius="lg" className="p-6 sm:p-8">
        <h1 className="display-title text-[28px] text-ink sm:text-[34px]">{quiz.title}</h1>
        {quiz.description ? <p className="mt-2 max-w-[56ch] text-[14px] leading-relaxed text-ink-soft">{quiz.description}</p> : null}
        <p className="mt-3 text-[13px] text-ink-muted">
          {average === null
            ? "Você ainda não fez este simulado."
            : `Sua média aqui é ${grade(average)}, em ${attempts} ${attempts === 1 ? "tentativa" : "tentativas"}.`}
        </p>

        {options.length ? (
          <>
            <h2 className="mt-7 text-[13.5px] font-bold text-ink">Quantas questões?</h2>
            <Segmented options={options} value={count} onChange={setCount} className="mt-2.5" />

            <h2 className="mt-6 text-[13.5px] font-bold text-ink">Que média você quer atingir?</h2>
            <Segmented
              options={TARGETS.map((value) => ({ id: value, label: String(value) }))}
              value={target}
              onChange={setTarget}
              className="mt-2.5"
            />

            <div className="mt-7 flex flex-col gap-4 border-t border-ink/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[13.5px] leading-relaxed text-ink-soft">
                Acerte pelo menos <strong className="text-ink">{needed} de {count}</strong> em até{" "}
                <strong className="text-ink">{formatMinutes(count * MINUTES_PER_QUESTION)}</strong>.
              </p>
              <GlassButton size="lg" disabled={pending} onClick={() => onStart({ count, target })}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} /> : <Play className="h-4 w-4" strokeWidth={2} />}
                {pending ? "Sorteando" : "Começar"}
              </GlassButton>
            </div>
          </>
        ) : (
          <p className="mt-6 text-[13.5px] text-ink-muted">Este simulado ainda não tem questões.</p>
        )}
      </GlassCard>
    </div>
  );
}