import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import { Textarea } from "@/components/ui/textarea";
import { useNoteActions } from "@/hooks/use-notes";

const ICON =
  "grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink disabled:opacity-50";

export default function NoteItem({ note, source }) {
  const { update, remove } = useNoteActions();
  const [draft, setDraft] = useState(null);
  const text = note.text ?? "";
  const date = new Date(note.created_date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
  const save = () => update.mutate({ id: note.id, text: draft }, { onSuccess: () => setDraft(null) });

  return (
    <li className="rounded-[18px] border border-ink/10 bg-ink/[0.04] p-4">
      {source}
      {note.quote ? (
        <blockquote className="border-l-2 border-brand2 pl-3 text-[13px] leading-relaxed text-ink-soft">{note.quote}</blockquote>
      ) : null}

      {draft === null ? (
        text ? <p className="mt-2 whitespace-pre-wrap break-words text-[14px] leading-relaxed text-ink">{text}</p> : null
      ) : (
        <div className="mt-3 space-y-2">
          <Textarea aria-label="Editar anotação" autoFocus rows={3} maxLength={4000} value={draft} onChange={(event) => setDraft(event.target.value)} className="rounded-[14px] border-ink/15 text-ink" />
          <div className="flex gap-2">
            <GlassButton size="sm" disabled={update.isPending || (!draft.trim() && !note.quote)} onClick={save}>
              {update.isPending ? "Salvando" : "Salvar"}
            </GlassButton>
            <GlassButton size="sm" variant="quiet" onClick={() => setDraft(null)}>Cancelar</GlassButton>
          </div>
        </div>
      )}

      <div className="-mb-2 mt-1 flex items-center justify-between">
        <span className="num text-[11px] text-ink-muted">
          {date}
          {note.page ? `, página ${note.page}` : ""}
        </span>
        <span className="flex">
          <button type="button" aria-label="Editar anotação" className={ICON} onClick={() => setDraft(text)}>
            <Pencil className="h-4 w-4" strokeWidth={1.9} />
          </button>
          <button type="button" aria-label="Apagar anotação" className={ICON} disabled={remove.isPending} onClick={() => remove.mutate(note.id)}>
            <Trash2 className="h-4 w-4" strokeWidth={1.9} />
          </button>
        </span>
      </div>
    </li>
  );
}