import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { TAB_MODULES, isNavActive, useActivePath } from "@/lib/navigation";

export default function GlassTabBar() {
  const pathname = useActivePath();

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-[max(14px,env(safe-area-inset-bottom))] z-40 mx-auto w-[calc(100%-1.5rem)] max-w-[420px] px-0 md:max-w-[600px] lg:hidden"
    >
      <div className="glass glass-lens flex items-center gap-0.5 rounded-full p-1.5">
        {TAB_MODULES.map((item) => {
          const active = isNavActive(pathname, item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-[54px] flex-1 flex-col items-center justify-center gap-1 rounded-full transition-all duration-200",
                active ? "bg-glass-strong text-brand" : "text-ink-muted hover:text-ink-soft",
              )}
            >
              <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.1 : 1.6} />
              <span className="text-[10px] font-semibold tracking-[0.01em] md:text-[12px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}