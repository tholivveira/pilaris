import { Link } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import TrellisArt from "@/components/brand/TrellisArt";
import { glassButton } from "@/components/glass/GlassButton";
import { cn } from "@/lib/utils";

export default function ComingSoon({ phase, title, description, icon: Icon }) {
  return (
    <GlassCard radius="lg" className="relative overflow-hidden p-7 sm:p-10">
      <TrellisArt className="pointer-events-none absolute -right-4 -top-2 h-28 w-32 opacity-[0.14]" />
      <div className="relative max-w-[46ch]">
        <div className="flex items-center gap-2.5">
          {Icon ? (
            <span className="flex h-10 w-10 items-center justify-center rounded-[14px] border border-ink/10 bg-ink/5 text-brand">
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </span>
          ) : null}
          <p className="eyebrow">Fase {phase}</p>
        </div>
        <h1 className="display-title mt-4 text-[30px] text-ink sm:text-[36px]">{title}</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">{description}</p>
        <p className="mt-5 text-[12.5px] text-ink-muted">
          Esta parte entra na próxima etapa do Pilaris. O design system, os temas e a navegação já estão no ar.
        </p>
        <Link to="/" className={cn(glassButton({ variant: "glass", size: "md" }), "mt-6 w-full sm:w-auto")}>
          Voltar ao início
        </Link>
      </div>
    </GlassCard>
  );
}