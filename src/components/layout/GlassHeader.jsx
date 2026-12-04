import { Bell } from "lucide-react";
import PilarisMark from "@/components/brand/PilarisMark";
import ThemeToggle from "@/components/theme/ThemeToggle";

export default function GlassHeader() {
  return (
    <header className="sticky top-3 z-30 lg:top-0">
      <div className="glass flex items-center gap-3 rounded-full py-2 pl-2 pr-2">
        <PilarisMark />
        <div className="min-w-0 flex-1 leading-none">
          <p className="font-heading text-[17px] font-extrabold tracking-[-0.03em] text-ink">
            Pilaris<span className="text-brand">.</span>
          </p>
          <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.24em] text-ink-muted">Engenharia Civil</p>
        </div>
        <button
          type="button"
          aria-label="Notificações"
          className="glass relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink transition-transform duration-200 hover:scale-[1.04] active:scale-95"
        >
          <Bell className="h-[18px] w-[18px]" strokeWidth={1.6} />
          <span className="absolute right-3 top-3 h-1.5 w-1.5 rounded-full bg-brand2 ring-2 ring-[hsl(var(--surface-solid)/0.9)]" />
        </button>
        <ThemeToggle />
      </div>
    </header>
  );
}