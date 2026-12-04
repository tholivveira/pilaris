import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import PilarisMark from "@/components/brand/PilarisMark";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { NAV_ITEMS, isNavActive, useActivePath } from "@/components/layout/GlassTabBar";

export default function SideNav() {
  const pathname = useActivePath();

  return (
    <aside className="sticky top-6 hidden h-[calc(100dvh-3rem)] w-[252px] shrink-0 lg:block">
      <div className="glass flex h-full flex-col rounded-[32px] p-4">
        <div className="flex items-center gap-2.5 px-2 py-1">
          <PilarisMark />
          <div className="leading-none">
            <p className="font-heading text-[17px] font-extrabold tracking-[-0.03em] text-ink">
              Pilaris<span className="text-brand">.</span>
            </p>
            <p className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.24em] text-ink-muted">Engenharia Civil</p>
          </div>
        </div>

        <nav aria-label="Navegação principal" className="mt-6 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(pathname, item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[46px] items-center gap-3 rounded-full px-3.5 text-[14px] font-semibold transition-colors duration-200",
                  active ? "bg-glass-strong text-brand" : "text-ink-soft hover:bg-glass hover:text-ink",
                )}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.1 : 1.6} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto">
          <div className="glass rounded-[20px] p-3">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-ink-muted">Aparência</p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="text-[12px] font-medium text-ink-soft">Tema e vidro</p>
              <ThemeToggle className="h-9 w-9" />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}