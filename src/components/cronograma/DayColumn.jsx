import { Draggable, Droppable } from "@hello-pangea/dnd";
import { GripVertical, Plus } from "lucide-react";
import TaskRow from "@/components/cronograma/TaskRow";
import { cn } from "@/lib/utils";

// Sem vidro aqui: o desfoque desloca o cartão que está sendo arrastado.
export default function DayColumn({ day, today, tasks, trackNames, onAdd, onEdit, onToggle }) {
  return (
    <section className={cn("flex flex-col rounded-[22px] border bg-surface-solid p-2.5", today ? "border-brand2" : "border-ink/10")}>
      <div className="flex items-center justify-between pl-2">
        <h2 className="font-heading text-[13.5px] font-extrabold capitalize text-ink">
          {day.name} <span className="num ml-1 text-[11.5px] font-medium text-ink-muted">{day.number}</span>
        </h2>
        <button
          type="button"
          aria-label={`Adicionar atividade em ${day.name}`}
          onClick={onAdd}
          className="grid h-10 w-10 place-items-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
        </button>
      </div>
      <Droppable droppableId={day.key}>
        {(drop, { isDraggingOver }) => (
          <div
            ref={drop.innerRef}
            {...drop.droppableProps}
            className={cn("min-h-[56px] flex-1 rounded-[16px] transition-colors md:min-h-[132px]", isDraggingOver && "bg-ink/[0.07]")}
          >
            {tasks.map((task, index) => (
              <Draggable key={task.id} draggableId={task.id} index={index}>
                {(drag, { isDragging }) => (
                  <div
                    ref={drag.innerRef}
                    {...drag.draggableProps}
                    className={cn("mb-1.5 rounded-[14px] border border-ink/10 bg-surface-solid py-1.5", isDragging && "shadow-2xl")}
                  >
                    <TaskRow task={task} trackName={trackNames.get(task.track_id)} onToggle={() => onToggle(task)} onEdit={() => onEdit(task)}>
                      <span {...drag.dragHandleProps} aria-label={`Mover ${task.title}`} className="grid h-9 w-7 shrink-0 cursor-grab place-items-center text-ink-muted">
                        <GripVertical className="h-4 w-4" strokeWidth={1.9} />
                      </span>
                    </TaskRow>
                  </div>
                )}
              </Draggable>
            ))}
            {drop.placeholder}
          </div>
        )}
      </Droppable>
    </section>
  );
}