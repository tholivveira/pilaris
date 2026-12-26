import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { DragDropContext } from "@hello-pangea/dnd";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import GlassCard from "@/components/glass/GlassCard";
import DayColumn from "@/components/cronograma/DayColumn";
import TaskDialog from "@/components/cronograma/TaskDialog";
import WeekSummary from "@/components/cronograma/WeekSummary";
import { useSchedule, useTrackNames } from "@/hooks/use-schedule";
import { dayKey } from "@/lib/study-metrics";
import { addDays, weekDays, weekStart } from "@/lib/week";

export const Route = createFileRoute("/_authed/cronograma")({
  head: () => ({ meta: [{ title: "Cronograma · Pilaris" }] }),
  component: CronogramaPage,
});

function CronogramaPage() {
  const [start, setStart] = useState(() => weekStart(new Date()));
  const [editing, setEditing] = useState(null);
  const days = weekDays(start);
  const schedule = useSchedule(days[0].key, days[6].key);
  const trackNames = new Map(useTrackNames().map((track) => [track.id, track.title]));
  const today = dayKey(new Date());
  const { tasks, update, isPending } = schedule;

  const onDragEnd = ({ destination, source, draggableId }) => {
    if (!destination || destination.droppableId === source.droppableId) return;
    update.mutate({ id: draggableId, date: destination.droppableId });
  };

  return (
    <div className="space-y-5">
      <GlassCard radius="lg" className="p-6 sm:p-7">
        <h1 className="display-title text-[30px] text-ink sm:text-[34px]">Cronograma</h1>
        <p className="mt-2 max-w-[56ch] text-[13.5px] leading-relaxed text-ink-soft">
          Planeje a semana de estudos. Arraste pela alça para mudar de dia e toque no título para editar.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <GlassButton variant="glass" size="icon" aria-label="Semana anterior" onClick={() => setStart(addDays(start, -7))}>
            <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
          </GlassButton>
          <span className="num min-w-[116px] text-center text-[13.5px] font-semibold text-ink">
            {days[0].number} a {days[6].number}
          </span>
          <GlassButton variant="glass" size="icon" aria-label="Próxima semana" onClick={() => setStart(addDays(start, 7))}>
            <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
          </GlassButton>
          <GlassButton variant="quiet" size="sm" onClick={() => setStart(weekStart(new Date()))}>Hoje</GlassButton>
          <GlassButton
            size="sm"
            className="sm:ml-auto"
            onClick={() => setEditing({ date: days.some((day) => day.key === today) ? today : days[0].key })}
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            Nova atividade
          </GlassButton>
        </div>
      </GlassCard>

      {isPending ? <p className="px-1 text-[13px] text-ink-muted">Carregando a semana</p> : null}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          {days.map((day) => (
            <DayColumn
              key={day.key}
              day={day}
              today={day.key === today}
              tasks={tasks.filter((task) => task.date === day.key)}
              trackNames={trackNames}
              onAdd={() => setEditing({ date: day.key })}
              onEdit={setEditing}
              onToggle={(task) => update.mutate({ id: task.id, done: !task.done })}
            />
          ))}
          <WeekSummary tasks={tasks} />
        </div>
      </DragDropContext>
      <TaskDialog task={editing} schedule={schedule} onClose={() => setEditing(null)} />
    </div>
  );
}