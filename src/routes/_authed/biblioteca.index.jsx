import { createFileRoute } from "@tanstack/react-router";
import GlassButton from "@/components/glass/GlassButton";
import GlassCard from "@/components/glass/GlassCard";
import BookSearch from "@/components/biblioteca/BookSearch";
import ContinueReading from "@/components/biblioteca/ContinueReading";
import FilterChips from "@/components/biblioteca/FilterChips";
import LevelMark from "@/components/biblioteca/LevelMark";
import Shelf from "@/components/biblioteca/Shelf";
import StatStrip from "@/components/glass/StatStrip";
import Segmented from "@/components/laboratorio/Segmented";
import { listReading } from "@/lib/reading-fns";
import { listBooks } from "@/lib/server-fns";
import { LEVELS, groupByShelf } from "@/lib/shelves";

const VIEWS = [
  { id: "capas", label: "Capas" },
  { id: "lombadas", label: "Lombadas" },
];

const text = (value) => (typeof value === "string" && value ? value.slice(0, 80) : undefined);

export const Route = createFileRoute("/_authed/biblioteca/")({
  validateSearch: (search) => ({
    q: text(search.q),
    categoria: text(search.categoria),
    nivel: LEVELS.includes(search.nivel) ? search.nivel : undefined,
    vista: search.vista === "lombadas" ? "lombadas" : undefined,
  }),
  loaderDeps: ({ search: { q, categoria, nivel } }) => ({ q, categoria, nivel }),
  loader: ({ deps }) =>
    Promise.all([listBooks({ data: { q: deps.q, shelf: deps.categoria, level: deps.nivel } }), listReading()]),
  head: () => ({
    meta: [
      { title: "Biblioteca · Pilaris" },
      { name: "description", content: "Livros técnicos de Engenharia Civil organizados em estantes." },
    ],
  }),
  component: BibliotecaPage,
});

function BibliotecaPage() {
  const [{ books, shelves, levels }, reading] = Route.useLoaderData();
  const { q, categoria, nivel, vista } = Route.useSearch();
  const navigate = Route.useNavigate();
  const filter = (patch) => navigate({ search: (current) => ({ ...current, ...patch }), replace: true, resetScroll: false });
  const filtered = q || categoria || nivel;

  return (
    <div className="stagger space-y-5">
      <GlassCard radius="lg" className="space-y-5 p-6 sm:p-7">
        <div className="grid items-center gap-5 md:grid-cols-2">
          <div>
            <p className="eyebrow">Acervo técnico</p>
            <h1 className="display-title mt-2 text-[30px] text-ink sm:text-[34px]">Biblioteca</h1>
            <p className="mt-2 max-w-[52ch] text-[13.5px] leading-relaxed text-ink-soft">
              Uma estante para cada área, com os livros do mais simples ao mais avançado.
            </p>
          </div>
          <BookSearch value={q} />
        </div>
        <StatStrip
          stats={[
            { value: books.length, label: "livros" },
            { value: shelves.length, label: "estantes" },
            { value: Object.keys(reading).length, label: "em leitura" },
          ]}
          className="border-t border-ink/10 pt-4"
        />
        <FilterChips label="Categoria" allLabel="Todas" options={shelves} value={categoria} onChange={(next) => filter({ categoria: next })} />
        <FilterChips
          label="Nível"
          allLabel="Todos"
          options={levels.map((level) => ({ ...level, mark: <LevelMark level={level.id} /> }))}
          value={nivel}
          onChange={(next) => filter({ nivel: next })}
        />
      </GlassCard>

      {filtered ? null : <ContinueReading books={books} reading={reading} />}

      <div className="flex min-h-[44px] flex-wrap items-center gap-3 px-1">
        <p role="status" className="text-[13px] text-ink-soft">
          {books.length} {books.length === 1 ? "livro" : "livros"}
          {q ? ` para “${q}”` : ""}
        </p>
        {categoria || nivel ? (
          <GlassButton variant="quiet" size="sm" onClick={() => filter({ categoria: undefined, nivel: undefined })}>
            Limpar filtros
          </GlassButton>
        ) : null}
        <Segmented
          options={VIEWS}
          value={vista ?? "capas"}
          onChange={(next) => filter({ vista: next === "lombadas" ? next : undefined })}
          className="ml-auto w-[210px]"
        />
      </div>

      {groupByShelf(books).map((shelf) => (
        <Shelf key={shelf.name} name={shelf.name} books={shelf.books} reading={reading} spines={vista === "lombadas"} />
      ))}
      {books.length ? null : (
        <p className="py-8 text-center text-[13px] text-ink-muted">
          {filtered ? "Nenhum livro com essa combinação. Mude a busca ou limpe os filtros." : "Nenhum livro cadastrado ainda."}
        </p>
      )}
    </div>
  );
}