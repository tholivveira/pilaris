import { createFileRoute, useNavigate } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import BackLink from "@/components/carreira/BackLink";
import CompareRadar from "@/components/carreira/CompareRadar";
import CompareTable from "@/components/carreira/CompareTable";
import { CAREERS, careerById } from "@/lib/carreiras";
import { cn } from "@/lib/utils";

const LIMIT = 3;

export const Route = createFileRoute("/_authed/carreira/comparar")({
  validateSearch: (search) => (typeof search.areas === "string" ? { areas: search.areas } : {}),
  head: () => ({ meta: [{ title: "Comparar carreiras · Pilaris" }] }),
  component: CompararPage,
});

function CompararPage() {
  const { areas } = Route.useSearch();
  const navigate = useNavigate();
  const chosen = [...new Set((areas ?? "estruturas,obras").split(","))].filter(careerById).slice(0, LIMIT);
  const ids = chosen.length ? chosen : ["estruturas"];
  const careers = ids.map(careerById);

  const toggle = (id) => {
    const next = ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
    navigate({ to: "/carreira/comparar", search: { areas: next.join(",") }, replace: true, resetScroll: false });
  };

  return (
    <div className="space-y-4">
      <BackLink />
      <div>
        <h1 className="display-title text-[28px] text-ink sm:text-[34px]">Painel comparativo</h1>
        <p className="mt-2 max-w-[56ch] text-[13.5px] leading-relaxed text-ink-soft">
          Escolha até {LIMIT} áreas e compare perfil, rotina, ferramentas e caminho de entrada.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Áreas para comparar">
        {CAREERS.map(({ id, title }) => {
          const selected = ids.includes(id);
          const blocked = selected ? ids.length === 1 : ids.length === LIMIT;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              disabled={blocked}
              onClick={() => toggle(id)}
              className={cn(
                "min-h-[44px] rounded-full border px-4 text-[12.5px] font-semibold transition-colors duration-200",
                selected ? "border-brand bg-brand text-brand-ink" : "border-ink/20 text-ink-soft hover:text-ink disabled:opacity-40",
              )}
            >
              {title}
            </button>
          );
        })}
      </div>

      <GlassCard radius="lg" className="p-4 sm:p-6">
        <CompareRadar careers={careers} />
        <p className="mt-2 text-center text-[11.5px] text-ink-muted">Escala de 1 a 5, avaliação editorial do Pilaris.</p>
      </GlassCard>
      <GlassCard radius="lg" className="p-4 sm:p-6">
        <CompareTable careers={careers} />
      </GlassCard>
    </div>
  );
}