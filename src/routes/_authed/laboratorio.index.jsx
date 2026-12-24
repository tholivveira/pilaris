import { createFileRoute, Link } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import { LAB_GROUPS } from "@/lib/navigation";

export const Route = createFileRoute("/_authed/laboratorio/")({
  head: () => ({
    meta: [
      { title: "Laboratório · Pilaris" },
      {
        name: "description",
        content:
          "Calculadoras de engenharia civil: viga biapoiada, viga em balanço, seção transversal, pilar de concreto, conversor de unidades, formulário, elementos 3D, simulações de carregamento, cargas dinâmicas e editor de estruturas.",
      },
    ],
  }),
  component: LaboratorioPage,
});

function LaboratorioPage() {
  return (
    <div className="space-y-6 pb-2">
      <GlassCard radius="lg" className="relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 blueprint-grid-fine opacity-60"
          style={{
            maskImage: "radial-gradient(120% 100% at 90% 0%, #000 0%, transparent 70%)",
            WebkitMaskImage: "radial-gradient(120% 100% at 90% 0%, #000 0%, transparent 70%)",
          }}
        />
        <div className="relative">
          <p className="eyebrow">Laboratório</p>
          <h1 className="display-title mt-3 text-[30px] text-ink sm:text-[36px]">
            Calcule antes de construir<span className="text-brand">.</span>
          </h1>
          <p className="mt-3 max-w-[46ch] text-[13.5px] leading-relaxed text-ink-soft">
            Ferramentas de cálculo rápido com as hipóteses de cada formulação à vista.
          </p>
        </div>
      </GlassCard>

      {LAB_GROUPS.map((group) => (
        <section key={group.title}>
          <h2 className="mb-3 font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">{group.title}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {group.tools.map(({ to, label, hint, icon: Icon }) => (
              <GlassCard
                key={to}
                as={Link}
                to={to}
                className="group flex min-h-[118px] flex-col justify-between p-4 transition-transform duration-200 hover:scale-[1.01]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-[14px] border border-ink/10 bg-ink/5 text-brand">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
                </span>
                <span>
                  <span className="block font-heading text-[14.5px] font-bold tracking-[-0.01em] text-ink">{label}</span>
                  <span className="mt-0.5 block text-[11.5px] text-ink-muted">{hint}</span>
                </span>
              </GlassCard>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}