import { Suspense, lazy } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Building2, CalendarDays, Layers, Tags } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import Chip from "@/components/glass/Chip";
import ReadingMarker from "@/components/biblioteca/ReadingMarker";
import ReadingPlan from "@/components/biblioteca/ReadingPlan";
import NotesPanel from "@/components/notas/NotesPanel";
import { getReading } from "@/lib/reading-fns";
import { getBook } from "@/lib/server-fns";

const BookViewer = lazy(() => import("@/components/biblioteca/BookViewer"));

export const Route = createFileRoute("/_authed/biblioteca/$bookId")({
  loader: async ({ params }) => {
    const [book, saved] = await Promise.all([
      getBook({ data: { id: params.bookId } }),
      getReading({ data: { bookId: params.bookId } }),
    ]);
    if (!book) throw notFound();
    return { book, saved };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.book.title ?? "Livro"} · Pilaris` }] }),
  component: BookPage,
});

function BookPage() {
  const { book, saved } = Route.useLoaderData();

  return (
    <div className="space-y-5">
      <Link
        to="/biblioteca"
        className="inline-flex min-h-[36px] items-center gap-1.5 text-[13px] font-semibold text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2} />
        Biblioteca
      </Link>

      <GlassCard radius="lg" className="p-5 sm:p-7">
        <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-7">
          <Suspense fallback={<div className="h-[392px] sm:h-[472px]" />}>
            <BookViewer book={book} />
          </Suspense>
          <div className="min-w-0">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-ink-muted">{book.shelf}</p>
            <h1 className="display-title mt-2 text-[22px] leading-[1.12] text-ink sm:text-[30px]">{book.title}</h1>
            <p className="mt-2 text-[13px] text-ink-soft">{book.author}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {book.level ? <Chip>{book.level}</Chip> : null}
              {book.year ? <Chip tone="neutral">{book.year}</Chip> : null}
            </div>
          </div>
        </div>
      </GlassCard>

      {book.pages ? <ReadingMarker key={book.id} bookId={book.id} pages={book.pages} saved={saved} /> : null}

      <NotesPanel
        key={`notas-${book.id}`}
        source={{ kind: "livro", source_id: book.id, source_title: book.title, ...(saved ? { page: saved } : {}) }}
        hint={saved ? `A nota guarda a página marcada: ${saved}.` : "Marque a página atual para guardá-la junto com a nota."}
      />

      <GlassCard radius="lg" className="p-5 sm:p-7">
        <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Sobre o livro</h2>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-soft">{book.summary}</p>

        {book.topics?.length ? (
          <>
            <h2 className="mt-6 flex items-center gap-2 font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">
              <Tags className="h-4 w-4 text-ink-muted" strokeWidth={1.8} />
              Tópicos-chave
            </h2>
            <ul className="mt-3 space-y-2">
              {book.topics.map((topic) => (
                <li key={topic} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ink-soft">
                  <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-brand" />
                  {topic}
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <Fact icon={Building2} label="Estante" value={book.shelf} />
          <Fact icon={CalendarDays} label="Ano" value={book.year ? String(book.year) : "—"} />
          <Fact icon={BookOpen} label="Páginas" value={book.pages ? String(book.pages) : "—"} />
          <Fact icon={Layers} label="Nível" value={book.level ?? "—"} />
        </div>
      </GlassCard>

      {book.pages ? <ReadingPlan pages={book.pages} /> : null}
    </div>
  );
}

function Fact({ icon: Icon, label, value }) {
  return (
    <div className="rounded-[16px] border border-ink/10 bg-ink/[0.04] px-3 py-2.5">
      <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-ink-muted">
        <Icon className="h-3 w-3" strokeWidth={2} />
        {label}
      </p>
      <p className="num mt-1 truncate text-[12.5px] font-medium text-ink">{value}</p>
    </div>
  );
}