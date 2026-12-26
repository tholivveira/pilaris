import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, ChevronRight, Send } from "lucide-react";
import { toast } from "sonner";
import GlassButton from "@/components/glass/GlassButton";
import GlassCard from "@/components/glass/GlassCard";
import ProgressBar from "@/components/glass/ProgressBar";
import QuestionCard from "@/components/simulados/QuestionCard";
import QuestionMap from "@/components/simulados/QuestionMap";
import QuizResult from "@/components/simulados/QuizResult";
import QuizTimer from "@/components/simulados/QuizTimer";
import { MINUTES_PER_QUESTION } from "@/lib/quiz";
import { submitQuiz } from "@/lib/quiz-fns";

export default function QuizRunner({ quiz, questions, target, onRestart }) {
  const router = useRouter();
  const client = useQueryClient();
  const submit = useServerFn(submitQuiz);
  const totalSeconds = questions.length * MINUTES_PER_QUESTION * 60;
  const [deadline] = useState(() => Date.now() + totalSeconds * 1000);
  const [remaining, setRemaining] = useState(totalSeconds);
  const [answers, setAnswers] = useState({});
  const [index, setIndex] = useState(0);
  const [asking, setAsking] = useState(false);
  const [status, setStatus] = useState("running");
  const [result, setResult] = useState(null);

  const blank = questions.length - Object.keys(answers).length;
  const last = index === questions.length - 1;

  const finish = useCallback(async () => {
    setStatus("sending");
    try {
      const durationSec = Math.min(totalSeconds, Math.max(0, totalSeconds - Math.round((deadline - Date.now()) / 1000)));
      const questionIds = questions.map((question) => question.id);
      setResult(await submit({ data: { quizId: quiz.id, questionIds, answers, target, durationSec } }));
      window.scrollTo({ top: 0 });
      client.invalidateQueries({ queryKey: ["today"] });
      router.invalidate();
    } catch {
      setStatus("failed");
      toast.error("Não foi possível corrigir agora. Suas respostas continuam aqui, tente de novo.");
    }
  }, [answers, client, deadline, questions, quiz.id, router, submit, target, totalSeconds]);

  useEffect(() => {
    if (result) return undefined;
    const timer = window.setInterval(() => setRemaining(Math.max(0, Math.round((deadline - Date.now()) / 1000))), 1000);
    return () => window.clearInterval(timer);
  }, [deadline, result]);

  useEffect(() => {
    if (remaining === 0 && status === "running") finish();
  }, [remaining, status, finish]);

  if (result) return <QuizResult quiz={quiz} questions={questions} result={result} onRestart={onRestart} />;

  const go = (next) => {
    setIndex(next);
    setAsking(false);
  };

  return (
    <div className="space-y-4">
      <GlassCard radius="lg" className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="min-w-0 font-heading text-[19px] font-extrabold tracking-[-0.025em] text-ink sm:text-[22px]">{quiz.title}</h1>
          <QuizTimer remaining={remaining} />
        </div>
        <ProgressBar value={Math.round(((questions.length - blank) / questions.length) * 100)} className="mt-4" />
        <p className="mt-2 text-[12.5px] text-ink-muted">
          {questions.length - blank} de {questions.length} respondidas, para média {target}
        </p>
      </GlassCard>

      <QuestionCard
        question={questions[index]}
        index={index}
        total={questions.length}
        chosen={answers[questions[index].id]}
        onChoose={(letter) => setAnswers((current) => ({ ...current, [questions[index].id]: letter }))}
      />

      <GlassCard radius="lg" className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <GlassButton variant="glass" size="sm" onClick={() => go(index - 1)} disabled={index === 0}>
              <ChevronLeft className="h-4 w-4" strokeWidth={2} />
              Anterior
            </GlassButton>
            <GlassButton variant={last ? "glass" : "primary"} size="sm" onClick={() => go(index + 1)} disabled={last}>
              Próxima
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </GlassButton>
          </div>
          <GlassButton
            variant={last || asking ? "primary" : "glass"}
            size="sm"
            disabled={status === "sending"}
            onClick={() => (blank && !asking ? setAsking(true) : finish())}
          >
            {status === "sending" ? "Corrigindo" : asking ? "Finalizar mesmo assim" : "Finalizar"}
            <Send className="h-4 w-4" strokeWidth={2} />
          </GlassButton>
        </div>
        {asking ? (
          <p role="status" className="mt-3 text-[13px] text-ink-soft">
            {blank === 1 ? "Falta 1 questão em branco, que conta como erro." : `Faltam ${blank} questões em branco, que contam como erro.`}
          </p>
        ) : null}
        <QuestionMap questions={questions} answers={answers} index={index} onPick={go} />
      </GlassCard>
    </div>
  );
}