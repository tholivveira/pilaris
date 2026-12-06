import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import CalcPage from "@/components/laboratorio/CalcPage";
import { Input } from "@/components/ui/input";
import { FORMULA_GROUPS } from "@/lib/formulas";

export const Route = createFileRoute("/_authed/laboratorio/formulario")({
  head: () => ({ meta: [{ title: "Formulário · Pilaris" }] }),
  component: FormularioPage,
});

function FormularioPage() {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();

  const groups = FORMULA_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      `${item.label} ${item.expression} ${item.note ?? ""}`.toLowerCase().includes(term),
    ),
  })).filter((group) => group.items.length);

  return (
    <CalcPage
      title="Formulário"
      description="As fórmulas que aparecem nas calculadoras e nas aulas, reunidas por tema."
    >
      <div className="flex items-center gap-2 rounded-[16px] border border-ink/12 bg-ink/[0.04] px-3 focus-within:border-brand/50">
        <Search className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.8} />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar fórmula, símbolo ou tema"
          className="h-11 border-0 bg-transparent px-0 text-[13.5px] shadow-none focus-visible:ring-0"
        />
      </div>

      {groups.length ? (
        groups.map((group) => (
          <GlassCard key={group.id} radius="lg" className="p-5">
            <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">{group.title}</h2>
            <ul className="mt-3 space-y-2.5">
              {group.items.map((item) => (
                <li key={`${group.id}-${item.expression}-${item.label}`}>
                  <p className="text-[11.5px] font-semibold text-ink-soft">{item.label}</p>
                  <p className="num mt-1 rounded-[12px] border border-ink/10 bg-ink/[0.04] px-3 py-2 text-[13px] text-ink">
                    {item.expression}
                  </p>
                  {item.note ? <p className="mt-1 text-[10.5px] text-ink-muted">{item.note}</p> : null}
                </li>
              ))}
            </ul>
          </GlassCard>
        ))
      ) : (
        <GlassCard radius="lg" className="p-6 text-center">
          <p className="text-[12.5px] font-semibold text-ink">Nenhuma fórmula encontrada</p>
          <p className="mt-1 text-[11.5px] text-ink-muted">Tente outro termo, como “flecha” ou “fcd”.</p>
        </GlassCard>
      )}
    </CalcPage>
  );
}