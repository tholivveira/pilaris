import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import BackLink from "@/components/carreira/BackLink";
import { GUIDE_SECTIONS, ROADMAP } from "@/lib/carreira-guia";

export const Route = createFileRoute("/_authed/carreira/guia")({
  head: () => ({ meta: [{ title: "Estágio, CREA e ART · Pilaris" }] }),
  component: GuiaPage,
});

function GuiaPage() {
  return (
    <div className="space-y-4">
      <BackLink />
      <div>
        <h1 className="display-title text-[28px] text-ink sm:text-[34px]">Da graduação à responsabilidade técnica</h1>
        <p className="mt-2 max-w-[60ch] text-[13.5px] leading-relaxed text-ink-soft">
          Um roteiro para se preparar e o essencial sobre estágio, registro, ART e piso salarial.
        </p>
      </div>

      <GlassCard as="section" radius="lg" className="p-5 sm:p-7">
        <h2 className="font-heading text-[19px] font-extrabold tracking-[-0.02em] text-ink">Roteiro</h2>
        <ol className="mt-4 divide-y divide-ink/10">
          {ROADMAP.map((stage) => (
            <li key={stage.title} className="grid gap-1 py-3.5 sm:grid-cols-[190px_1fr] sm:gap-5">
              <h3 className="text-[13.5px] font-bold text-ink">{stage.title}</h3>
              <p className="text-[13px] leading-relaxed text-ink-soft">{stage.text}</p>
            </li>
          ))}
        </ol>
      </GlassCard>

      <div className="grid items-start gap-4 md:grid-cols-2">
        {GUIDE_SECTIONS.map((section) => (
          <GlassCard key={section.id} as="section" radius="lg" className="p-5 sm:p-6">
            <h2 className="font-heading text-[18px] font-extrabold tracking-[-0.02em] text-ink">{section.title}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{section.intro}</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[13px] leading-relaxed text-ink-soft">
              {section.items.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
            <a
              href={section.source.href}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-[12.5px] font-semibold text-ink underline underline-offset-4"
            >
              {section.source.label}
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} />
            </a>
          </GlassCard>
        ))}
      </div>
      <p className="text-[12px] leading-relaxed text-ink-muted">
        Conteúdo informativo. Regras e taxas mudam: confirme na fonte oficial e no CREA do seu estado.
      </p>
    </div>
  );
}