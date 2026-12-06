import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, ArrowLeftRight, Box, Building2, MoveRight, PenTool, Ruler, Sigma, Square } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";

export const Route = createFileRoute("/_authed/laboratorio/")({
  head: () => ({
    meta: [
      { title: "Laboratório · Pilaris" },
      {
        name: "description",
        content:
          "Calculadoras de engenharia civil: viga biapoiada, viga em balanço, seção transversal, pilar de concreto, conversor de unidades, formulário e elementos 3D.",
      },
    ],
  }),
  component: LaboratorioPage,
});

const CALCULATORS = [
  {
    to: "/laboratorio/viga",
    title: "Viga biapoiada",
    hint: "Reações, cortante, momento e flecha",
    icon: Ruler,
  },
  {
    to: "/laboratorio/balanco",
    title: "Viga em balanço",
    hint: "Momento no engaste e flecha na ponta",
    icon: MoveRight,
  },
  {
    to: "/laboratorio/secao",
    title: "Seção transversal",
    hint: "Área, inércia, módulo e raio de giração",
    icon: Square,
  },
  {
    to: "/laboratorio/pilar",
    title: "Pilar de concreto",
    hint: "Armadura sob compressão centrada",
    icon: Building2,
  },
  {
    to: "/laboratorio/conversor",
    title: "Conversor de unidades",
    hint: "Força, tensão, momento, carga e mais",
    icon: ArrowLeftRight,
  },
  {
    to: "/laboratorio/elementos",
    title: "Elementos 3D",
    hint: "Pilar, viga e laje em escala real",
    icon: Box,
  },
  {
    to: "/laboratorio/formulario",
    title: "Formulário",
    hint: "Fórmulas de vigas, tensões e NBR",
    icon: Sigma,
  },
];

const ROADMAP = [
  { title: "Simulações de carregamento", hint: "Comportamento da estrutura", icon: Activity },
  { title: "Editor de estruturas", hint: "Planta, modelo e cálculo", icon: PenTool },
];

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

      <section>
        <h2 className="mb-3 font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Calculadoras</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {CALCULATORS.map(({ to, title, hint, icon: Icon }) => (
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
                <span className="block font-heading text-[14.5px] font-bold tracking-[-0.01em] text-ink">{title}</span>
                <span className="mt-0.5 block text-[11.5px] text-ink-muted">{hint}</span>
              </span>
            </GlassCard>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Em breve</h2>
        <GlassCard className="divide-y divide-ink/10 px-4">
          {ROADMAP.map(({ title, hint, icon: Icon }) => (
            <div key={title} className="flex items-center gap-3 py-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink/5 text-ink-muted">
                <Icon className="h-4 w-4" strokeWidth={1.7} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[12.5px] font-bold text-ink-soft">{title}</span>
                <span className="mt-0.5 block text-[11px] text-ink-muted">{hint}</span>
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-ink-muted">Em breve</span>
            </div>
          ))}
        </GlassCard>
      </section>
    </div>
  );
}