import { Link } from "@tanstack/react-router";
import { Play, Sparkles } from "lucide-react";
import { toast } from "sonner";
import GlassCard from "@/components/glass/GlassCard";
import TrellisArt from "@/components/brand/TrellisArt";
import { glassButton } from "@/components/glass/GlassButton";
import { cn } from "@/lib/utils";

export default function HomeHero({ continueTo = "/cursos", continueParams }) {
  return (
    <GlassCard radius="lg" className="relative overflow-hidden p-6 sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 blueprint-grid-fine opacity-70"
        style={{
          maskImage: "radial-gradient(120% 100% at 88% 0%, #000 0%, transparent 72%)",
          WebkitMaskImage: "radial-gradient(120% 100% at 88% 0%, #000 0%, transparent 72%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-28 h-64 w-64 rounded-full blur-2xl"
        style={{ background: "radial-gradient(circle, var(--brand-glow), transparent 70%)" }}
      />
      <TrellisArt className="pointer-events-none absolute -right-2 top-2 h-24 w-28 opacity-[0.16]" />

      <div className="relative">
        <p className="eyebrow">Plataforma de Engenharia Civil</p>
        <h1 className="display-title mt-3 text-[34px] text-ink sm:text-[42px]">
          Sua base, sua estrutura, sua carreira<span className="text-brand">.</span>
        </h1>
        <p className="mt-3 max-w-[34ch] text-[14px] leading-relaxed text-ink-soft sm:text-[15px]">
          Da matemática básica ao concreto armado: teoria, prática e laboratório num só lugar.
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Link
            to={continueTo}
            params={continueParams}
            className={cn(glassButton({ size: "lg" }), "w-full sm:w-auto")}
          >
            <Play className="h-4 w-4" strokeWidth={2.2} />
            Continuar estudando
          </Link>
          <button
            type="button"
            onClick={() => toast("O Tutor IA entra na próxima etapa do Pilaris.")}
            className={cn(glassButton({ variant: "glass", size: "lg" }), "w-full sm:w-auto")}
          >
            <Sparkles className="h-4 w-4" strokeWidth={1.8} />
            Perguntar ao Tutor IA
          </button>
        </div>
      </div>
    </GlassCard>
  );
}