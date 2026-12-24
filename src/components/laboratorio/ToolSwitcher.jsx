import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { LAB_TOOLS, useActivePath } from "@/lib/navigation";

/** Troca rápida entre ferramentas; no desktop a barra lateral já faz esse papel. */
export default function ToolSwitcher() {
  const pathname = useActivePath();
  const listRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector('[aria-current="page"]');
    if (item) list.scrollLeft = item.offsetLeft - (list.clientWidth - item.clientWidth) / 2;
  }, [pathname]);

  return (
    <nav
      ref={listRef}
      aria-label="Ferramentas do Laboratório"
      className="relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:hidden"
    >
      {LAB_TOOLS.map(({ to, label, icon: Icon }) => {
        const active = pathname === to;
        return (
          <Link
            key={to}
            to={to}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-4 text-[12.5px] font-semibold transition-colors duration-200",
              active ? "border-brand bg-brand text-brand-ink" : "border-ink/15 text-ink-soft hover:text-ink",
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.8} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}