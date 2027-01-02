import { Link } from "@tanstack/react-router";
import GlassBar from "@/components/glass/GlassBar";
import { cn } from "@/lib/utils";
import { TAB_MODULES, isNavActive, useActivePath } from "@/lib/navigation";

export default function GlassTabBar() {
  const pathname = useActivePath();
  const current = TAB_MODULES.findIndex((item) => isNavActive(pathname, item.to));

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-[max(14px,env(safe-area-inset-bottom))] z-40 mx-auto w-[calc(100%-1.5rem)] max-w-[420px] md:max-w-[560px] lg:hidden"
    >
      <GlassBar className="rounded-full p-1">
        <div className="relative flex">
          {current >= 0 ? (
            <span
              aria-hidden="true"
              className="glass-thumb absolute inset-y-0 left-0 rounded-full"
              style={{ width: `${100 / TAB_MODULES.length}%`, transform: `translateX(${current * 100}%)` }}
            />
          ) : null}
          {TAB_MODULES.map((item, index) => {
            const active = index === current;
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 rounded-full transition-colors duration-200",
                  active ? "text-ink" : "text-ink-soft hover:text-ink",
                )}
              >
                <Icon
                  className={cn("h-[21px] w-[21px] transition-transform duration-300", active && "scale-110")}
                  strokeWidth={active ? 2.2 : 1.7}
                />
                <span className="text-[10.5px] font-semibold md:text-[11.5px]">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </GlassBar>
    </nav>
  );
}