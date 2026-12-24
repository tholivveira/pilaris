import { Focus } from "lucide-react";
import GlassBar from "@/components/glass/GlassBar";
import ModulesMenu from "@/components/layout/ModulesMenu";
import NotificationBell from "@/components/layout/NotificationBell";
import PilarisMark from "@/components/brand/PilarisMark";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/utils";

/** `onFocus` só chega dentro de cursos e do Laboratório, onde o modo foco existe. */
export default function GlassHeader({ onFocus }) {
  return (
    <header className="sticky top-3 z-30 lg:top-0">
      <GlassBar className="flex items-center gap-2 rounded-full py-2 pl-3 pr-2">
        <PilarisMark />
        <div className="min-w-0 flex-1 leading-none">
          <p className="font-heading text-[17px] font-extrabold tracking-[-0.03em] text-ink">
            Pilaris<span className="text-brand">.</span>
          </p>
          <p
            className={cn(
              "mt-1 text-[8.5px] font-bold uppercase tracking-[0.24em] text-ink-muted",
              onFocus && "hidden sm:block",
            )}
          >
            Engenharia Civil
          </p>
        </div>
        {onFocus ? (
          <button
            type="button"
            onClick={onFocus}
            aria-label="Ativar modo foco"
            title="Oculta navegação e notificações"
            className="glass glass-control flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full text-ink transition-transform duration-200 active:scale-95 sm:px-4"
          >
            <Focus className="h-[18px] w-[18px]" strokeWidth={1.6} />
            <span className="hidden text-[13px] font-semibold sm:inline">Modo foco</span>
          </button>
        ) : null}
        <ModulesMenu />
        <NotificationBell />
        <ThemeToggle />
      </GlassBar>
    </header>
  );
}