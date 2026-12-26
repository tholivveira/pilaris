import { useState } from "react";
import { Trash2 } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useTrackNames } from "@/hooks/use-schedule";

const FIELD =
  "mt-1.5 h-11 w-full min-w-0 rounded-[14px] border border-ink/15 bg-surface-solid px-3 text-[14px] text-ink focus:outline-none focus:ring-2 focus:ring-brand dark:[color-scheme:dark]";

function Field({ label, children }) {
  return (
    <label className="block min-w-0 text-[12.5px] font-semibold text-ink-soft">
      {label}
      {children}
    </label>
  );
}

function TaskForm({ task, schedule, onClose }) {
  const tracks = useTrackNames();
  const [form, setForm] = useState({
    title: task.title ?? "",
    date: task.date,
    start: task.start ?? "",
    minutes: String(task.minutes ?? 30),
    track_id: task.track_id ?? "",
  });
  const set = (name) => (event) => setForm((current) => ({ ...current, [name]: event.target.value }));
  const busy = schedule.create.isPending || schedule.update.isPending || schedule.remove.isPending;

  const submit = (event) => {
    event.preventDefault();
    const values = { ...form, minutes: Number(form.minutes) };
    if (task.id) schedule.update.mutate({ id: task.id, ...values }, { onSuccess: onClose });
    else schedule.create.mutate({ ...values, done: false }, { onSuccess: onClose });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="O que estudar">
        <input required autoFocus maxLength={120} pattern=".*\S.*" value={form.title} onChange={set("title")} placeholder="Ex.: Revisar momento fletor" className={FIELD} />
      </Field>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label="Dia">
          <input type="date" required value={form.date} onChange={set("date")} className={FIELD} />
        </Field>
        <Field label="Horário (opcional)">
          <input type="time" value={form.start} onChange={set("start")} className={FIELD} />
        </Field>
        <Field label="Duração (min)">
          <input type="number" required min={5} max={720} step={1} value={form.minutes} onChange={set("minutes")} className={FIELD} />
        </Field>
      </div>
      <Field label="Trilha (opcional)">
        <select value={form.track_id} onChange={set("track_id")} className={FIELD}>
          <option value="">Nenhuma</option>
          {tracks.map((track) => (
            <option key={track.id} value={track.id}>{track.title}</option>
          ))}
        </select>
      </Field>
      <div className="flex flex-wrap gap-2">
        <GlassButton type="submit" size="sm" disabled={busy}>{busy ? "Salvando" : "Salvar"}</GlassButton>
        {task.id ? (
          <GlassButton variant="quiet" size="sm" disabled={busy} onClick={() => schedule.remove.mutate(task.id, { onSuccess: onClose })}>
            <Trash2 className="h-4 w-4" strokeWidth={1.9} />
            Apagar
          </GlassButton>
        ) : null}
      </div>
    </form>
  );
}

/** `task` nulo fecha a janela; sem `id`, cria uma atividade no dia informado. */
export default function TaskDialog({ task, schedule, onClose }) {
  return (
    <Dialog open={Boolean(task)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100%-2rem)] rounded-[24px] border-ink/15 bg-surface-solid text-ink sm:rounded-[24px]">
        <div>
          <DialogTitle className="font-heading text-[18px] font-extrabold text-ink">{task?.id ? "Editar atividade" : "Nova atividade"}</DialogTitle>
          <DialogDescription className="mt-2 text-[13px] text-ink-muted">Ela aparece no cronograma e nas metas do dia.</DialogDescription>
        </div>
        {task ? <TaskForm key={task.id ?? "nova"} task={task} schedule={schedule} onClose={onClose} /> : null}
      </DialogContent>
    </Dialog>
  );
}