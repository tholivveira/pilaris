import ProgressBar from "@/components/glass/ProgressBar";
import { formatMinutes } from "@/lib/study-metrics";

const sum = (tasks) => tasks.reduce((total, task) => total + (task.minutes || 0), 0);

export default function WeekSummary({ tasks }) {
  const done = tasks.filter((task) => task.done);
  const percent = tasks.length ? Math.round((done.length / tasks.length) * 100) : 0;

  return (
    <section className="flex flex-col justify-between gap-4 rounded-[22px] bg-ink/[0.06] p-4">
      <h2 className="font-heading text-[13.5px] font-extrabold text-ink">Resumo da semana</h2>
      <div>
        <p className="num text-[26px] font-semibold text-ink">
          {done.length}
          <span className="text-[15px] text-ink-muted"> de {tasks.length}</span>
        </p>
        <p className="text-[12px] text-ink-muted">atividades concluídas</p>
      </div>
      <ProgressBar value={percent} tone="accent" />
      <p className="num text-[12px] text-ink-soft">
        {formatMinutes(sum(done))} de {formatMinutes(sum(tasks))}
      </p>
    </section>
  );
}