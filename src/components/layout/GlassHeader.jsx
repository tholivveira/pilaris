import ModulesMenu from "@/components/layout/ModulesMenu";
import NotificationBell from "@/components/layout/NotificationBell";
import PilarisMark from "@/components/brand/PilarisMark";
import ThemeToggle from "@/components/theme/ThemeToggle";

export default function GlassHeader() {
  return (
    <header className="sticky top-3 z-30 lg:top-0">
      <div className="glass glass-lens flex items-center gap-3 rounded-full py-2 pl-2 pr-2">
        <PilarisMark />
        <div className="min-w-0 flex-1 leading-none">
          <p className="font-heading text-[17px] font-extrabold tracking-[-0.03em] text-ink">
            Pilaris<span className="text-brand">.</span>
          </p>
          <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.24em] text-ink-muted">Engenharia Civil</p>
        </div>
        <ModulesMenu />
        <NotificationBell />
        <ThemeToggle />
      </div>
    </header>
  );
}