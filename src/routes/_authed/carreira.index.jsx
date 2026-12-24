import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Columns3, FileText } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import { glassButton } from "@/components/glass/GlassButton";
import { CAREERS } from "@/lib/carreiras";

export const Route = createFileRoute("/_authed/carreira/")({
  head: () => ({
    meta: [
      { title: "Carreira · Pilaris" },
      { name: "description", content: "Áreas de atuação, comparação de perfis e guia profissional em Engenharia Civil." },
    ],
  }),
  component: CarreiraPage,
});

function CarreiraPage() {
  return (
    <div className="space-y-6">
      <GlassCard radius="lg" className="p-6 sm:p-8">
        <h1 className="display-title text-[30px] text-ink sm:text-[36px]">Carreiras em Engenharia Civil</h1>
        <p className="mt-3 max-w-[56ch] text-[14px] leading-relaxed text-ink-soft">
          Veja como é o trabalho em cada área, compare perfis e prepare estágio, registro e primeiros anos de profissão.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link to="/carreira/comparar" className={glassButton()}>
            <Columns3 className="h-4 w-4" strokeWidth={2} />
            Comparar áreas
          </Link>
          <Link to="/carreira/guia" className={glassButton({ variant: "glass" })}>
            <FileText className="h-4 w-4" strokeWidth={2} />
            Estágio, CREA e ART
          </Link>
        </div>
      </GlassCard>

      <section>
        <h2 className="mb-3 font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Áreas de atuação</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {CAREERS.map((career) => (
            <GlassCard
              key={career.id}
              as={Link}
              to="/carreira/$areaId"
              params={{ areaId: career.id }}
              className="group flex flex-col p-5"
            >
              <span className="flex items-start justify-between gap-3">
                <span className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">{career.title}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-muted transition-colors group-hover:text-ink" />
              </span>
              <span className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">{career.summary}</span>
              <span className="mt-4 text-[12px] text-ink-muted">Comece por: {career.steps[0].toLowerCase()}</span>
            </GlassCard>
          ))}
        </div>
      </section>
    </div>
  );
}