import { useDeferredValue, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Search } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import GlassCard from "@/components/glass/GlassCard";
import NoteItem from "@/components/notas/NoteItem";
import { listNotes } from "@/lib/notes-fns";

export const Route = createFileRoute("/_authed/anotacoes")({
  head: () => ({ meta: [{ title: "Anotações · Pilaris" }] }),
  component: AnotacoesPage,
});

function SourceLink({ note }) {
  const className = "mb-3 block truncate font-heading text-[13.5px] font-bold text-ink underline-offset-4 hover:underline";
  return note.kind === "livro" ? (
    <Link to="/biblioteca/$bookId" params={{ bookId: note.source_id }} className={className}>{note.source_title}</Link>
  ) : (
    <Link to="/cursos/$trackId/$lessonId" params={{ trackId: note.track_id, lessonId: note.source_id }} className={className}>{note.source_title}</Link>
  );
}

function AnotacoesPage() {
  const load = useServerFn(listNotes);
  const [text, setText] = useState("");
  const q = useDeferredValue(text.trim());
  const { data, isPending, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ["notes", "all", q],
    queryFn: ({ pageParam }) => load({ data: { ...(q ? { q } : {}), ...(pageParam ? { cursor: pageParam } : {}) } }),
    initialPageParam: null,
    getNextPageParam: (page) => page.next,
    placeholderData: (previous) => previous,
  });
  const notes = data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="space-y-5">
      <GlassCard radius="lg" className="p-6 sm:p-7">
        <h1 className="display-title text-[30px] text-ink sm:text-[34px]">Anotações</h1>
        <p className="mt-2 max-w-[52ch] text-[13.5px] leading-relaxed text-ink-soft">
          Trechos e comentários das suas aulas e livros. Para criar, abra uma aula e toque em Anotar.
        </p>
        <label className="mt-5 flex items-center gap-2 rounded-full bg-ink/[0.07] px-4 focus-within:ring-2 focus-within:ring-brand">
          <Search className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.8} aria-hidden="true" />
          <input
            type="search"
            value={text}
            maxLength={80}
            onChange={(event) => setText(event.target.value)}
            placeholder="Buscar nas anotações"
            aria-label="Buscar nas anotações"
            className="h-12 min-w-0 flex-1 bg-transparent text-[13.5px] text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </label>
      </GlassCard>

      {notes.length ? (
        <ul className="grid items-start gap-3 md:grid-cols-2">
          {notes.map((note) => (
            <NoteItem key={note.id} note={note} source={<SourceLink note={note} />} />
          ))}
        </ul>
      ) : (
        <p className="py-8 text-center text-[13px] text-ink-muted">
          {isPending ? "Carregando anotações" : q ? "Nenhuma anotação com esse texto." : "Você ainda não fez anotações."}
        </p>
      )}
      {hasNextPage ? (
        <GlassButton variant="glass" className="w-full" disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>
          {isFetchingNextPage ? "Carregando" : "Carregar mais"}
        </GlassButton>
      ) : null}
    </div>
  );
}