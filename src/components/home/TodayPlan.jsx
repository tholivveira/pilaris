import { useState } from "react";
import { Plus } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import GlassCard from "@/components/glass/GlassCard";
import TaskDialog from "@/components/cronograma/TaskDialog";
import TaskRow from "@/components/cronograma/TaskRow";
import { useSchedule, useTrackNames } from "@/hooks/use-schedule";
import { dayKey } from "@/lib/study-metrics";

/** Atividades de hoje do cronograma, como lista de metas para marcar. */
export default function TodayPlan() {
  const today = dayKey(new Date());
  const schedule = useSchedule(today, today);
  const trackNames = new Map(useTrackNames().map((track) => [track.id, track.title]));
  const [editing, setEditing] = useState(null);
  const { tasks, isPending, update } = schedule;

  return (
    <GlassCard className="p-4">
      {tasks.length ? (
        <ul className="space-y-1">
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskRow
                task={task}
                trackName={trackNames.get(task.track_id)}
                onToggle={() => update.mutate({ id: task.id, done: !task.done })}
                onEdit={() => setEditing(task)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-1 py-1 text-[13px] text-ink-soft">{isPending ? "Carregando o plano" : "Nada planejado para hoje."}</p>
      )}
      <GlassButton variant="glass" size="sm" className="mt-3" onClick={() => setEditing({ date: today })}>
        <Plus className="h-4 w-4" strokeWidth={2.2} />
        Adicionar para hoje
      </GlassButton>
      <TaskDialog task={editing} schedule={schedule} onClose={() => setEditing(null)} />
    </GlassCard>
  );
}