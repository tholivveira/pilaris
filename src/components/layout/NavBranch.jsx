import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { activeChildPath, isNavActive } from "@/lib/navigation";

/** Módulo da navegação; os subitens aparecem no módulo ativo ou com `expanded`. */
export default function NavBranch({ item, pathname, expanded = false, onNavigate }) {
  const active = isNavActive(pathname, item.to);
  const Icon = item.icon;
  const children = item.children && (active || expanded) ? item.children : [];
  const current = activeChildPath(children, pathname);

  return (
    <div className="shrink-0">
      <Link
        to={item.to}
        onClick={onNavigate}
        aria-current={active && !current ? "page" : undefined}
        className={cn(
          "flex min-h-[46px] items-center gap-3 rounded-full px-3.5 text-[14px] font-semibold transition-colors duration-200",
          active ? "bg-glass-strong text-brand" : "text-ink-soft hover:bg-glass hover:text-ink",
        )}
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.1 : 1.6} />
        {item.label}
      </Link>

      {children.length ? (
        <div className="my-1 ml-[22px] flex flex-col border-l border-ink/15 pl-3">
          {children.map((child) => (
            <Link
              key={child.to}
              to={child.to}
              onClick={onNavigate}
              aria-current={child.to === current ? "page" : undefined}
              className={cn(
                "flex items-center rounded-[10px] px-2.5 py-1.5 text-[12.5px] transition-colors duration-200",
                expanded ? "min-h-[44px]" : "min-h-[34px]",
                child.to === current ? "font-bold text-ink" : "font-medium text-ink-muted hover:text-ink",
              )}
            >
              {child.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}