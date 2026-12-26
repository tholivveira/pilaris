import { useState } from "react";
import { Link } from "@tanstack/react-router";
import GlassButton from "@/components/glass/GlassButton";
import GlassCard from "@/components/glass/GlassCard";
import NoteItem from "@/components/notas/NoteItem";
import { Textarea } from "@/components/ui/textarea";
import { useNoteActions, useSourceNotes } from "@/hooks/use-notes";

/** Anotações de uma aula ou livro. `source` identifica a origem gravada em cada nota. */
export default function NotesPanel({ source, hint }) {
  const { notes, isPending } = useSourceNotes(source.source_id);
  const { create } = useNoteActions();
  const [text, setText] = useState("");
  const add = () => create.mutate({ ...source, text }, { onSuccess: () => setText("") });

  return (
    <GlassCard as="section" radius="lg" className="space-y-4 p-5 sm:p-7">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Anotações</h2>
        <Link to="/anotacoes" className="text-[12.5px] font-semibold text-ink-muted transition-colors hover:text-ink">
          Ver todas
        </Link>
      </div>
      {hint ? <p className="text-[13px] leading-relaxed text-ink-soft">{hint}</p> : null}
      <Textarea
        aria-label="Nova anotação"
        rows={3}
        maxLength={4000}
        value={text}
        placeholder="Escreva uma ideia, dúvida ou resumo"
        onChange={(event) => setText(event.target.value)}
        className="rounded-[14px] border-ink/15 text-ink"
      />
      <GlassButton size="sm" disabled={!text.trim() || create.isPending} onClick={add}>
        {create.isPending ? "Salvando" : "Adicionar anotação"}
      </GlassButton>
      {isPending ? <p className="text-[13px] text-ink-muted">Carregando anotações</p> : null}
      {notes.length ? (
        <ul className="space-y-3">
          {notes.map((note) => (
            <NoteItem key={note.id} note={note} />
          ))}
        </ul>
      ) : null}
    </GlassCard>
  );
}