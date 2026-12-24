import { useCallback, useEffect, useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Send } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import ProgressBar from "@/components/glass/ProgressBar";
import QuestionCard from "@/components/simulados/QuestionCard";
import QuizTimer from "@/components/simulados/QuizTimer";
import QuizResult from "@/components/simulados/QuizResult";
import { cn } from "@/lib/utils";
import { submitQuiz } from "@/lib/server-fns";

export default function QuizRunner({ quiz, questions }) {
  const router = useRouter();
  const submit = useServerFn(submitQuiz);
  const totalSeconds = quiz.duration_min * 60;
  const [answers, setAnswers] = useState({});
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(totalSeconds);
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState(false);

  const answered = Object.keys(answers).length;
  const elapsed = totalSeconds - remaining;

  const finish = useCallback(async () => {
    if (pending) return;
    setPending(true);
    try {
      const payload = await submit({ data: { quizId: quiz.id, answers, durationSec: elapsed } });
      setResult(payload);
      await router.invalidate();
    } finally {
      setPending(false);
    }
  }, [answers, elapsed, pending, quiz.id, router, submit]);

  useEffect(() => {
    if (result) return undefined;
    const timer = window.setInterval(() => setRemaining((value) => (value > 0 ? value - 1 : 0)), 1000);
    return () => window.clearInterval(timer);
  }, [result]);

  useEffect(() => {
    if (remaining === 0 && !result && !pending) finish();
  }, [remaining, result, pending, finish]);

  function restart() {
    setResult(null);
    setAnswers({});
    setIndex(0);
    setRemaining(totalSeconds);
  }

  if (result) return <QuizResult quiz={quiz} questions={questions} result={result} onRestart={restart} />;

  const pct = questions.length ? Math.round((answered / questions.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <Link
        to="/cursos/simulados"
        className="inline-flex min-h-[32px] items-center gap-1.5 text-[12px] font-semibold text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
        Simulados
      </Link>

      <GlassCard radius="lg" className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow">Simulado cronometrado</p>
            <h1 className="display-title mt-2 text-[23px] text-ink sm:text-[28px]">{quiz.title}</h1>
          </div>
          <QuizTimer remaining={remaining} />
        </div>
        <div className="mt-4 flex items-center justify-between text-[11px] font-semibold text-ink-muted">
          <span>
            {answered} de {questions.length} respondidas
          </span>
          <span className="num">{pct}%</span>
        </div>
        <ProgressBar value={pct} className="mt-2" />
      </GlassCard>

      {questions.length ? (
        <QuestionCard
          question={questions[index]}
          index={index}
          total={questions.length}
          chosen={answers[questions[index].id]}
          onChoose={(letter) => setAnswers((prev) => ({ ...prev, [questions[index].id]: letter }))}
        />
      ) : (
        <p className="py-8 text-center text-[13px] text-ink-muted">Este simulado ainda não tem questões.</p>
      )}

      <GlassCard radius="lg" className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <GlassButton
              variant="glass"
              size="sm"
              onClick={() => setIndex((value) => Math.max(0, value - 1))}
              disabled={index === 0}
            >
              Anterior
            </GlassButton>
            <GlassButton
              variant="glass"
              size="sm"
              onClick={() => setIndex((value) => Math.min(questions.length - 1, value + 1))}
              disabled={index >= questions.length - 1}
            >
              Próxima
            </GlassButton>
          </div>
          <GlassButton onClick={finish} disabled={pending || !questions.length}>
            {pending ? "Corrigindo…" : "Finalizar simulado"}
            <Send className="h-4 w-4" strokeWidth={2} />
          </GlassButton>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {questions.map((question, questionIndex) => (
            <button
              key={question.id}
              type="button"
              onClick={() => setIndex(questionIndex)}
              aria-label={`Ir para a questão ${questionIndex + 1}`}
              aria-current={questionIndex === index ? "true" : undefined}
              className={cn(
                "num h-8 w-8 rounded-[10px] border text-[11.5px] font-semibold transition-colors",
                questionIndex === index
                  ? "border-transparent bg-brand text-brand-ink"
                  : answers[question.id]
                    ? "border-ink/30 bg-ink/10 text-ink"
                    : "border-ink/15 text-ink-muted hover:bg-ink/5",
              )}
            >
              {questionIndex + 1}
            </button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}