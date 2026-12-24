import { Link, useRouterState } from "@tanstack/react-router";
import { FlaskConical, GraduationCap, Home, Library, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { to: "/", label: "Início", icon: Home },
  { to: "/cursos", label: "Cursos", icon: GraduationCap },
  { to: "/laboratorio", label: "Laboratório", icon: FlaskConical },
  { to: "/biblioteca", label: "Biblioteca", icon: Library },
  { to: "/perfil", label: "Perfil", icon: UserRound },
];

export function useActivePath() {
  return useRouterState({ select: (state) => state.location.pathname });
}

/** Mantém a aba ativa também nas telas internas (ex.: /biblioteca/:id). */
export function isNavActive(pathname, to) {
  return pathname === to || (to !== "/" && pathname.startsWith(`${to}/`));
}

export default function GlassTabBar() {
  const pathname = useActivePath();

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-[max(14px,env(safe-area-inset-bottom))] z-40 mx-auto w-[calc(100%-1.5rem)] max-w-[420px] px-0 lg:hidden"
    >
      <div className="glass glass-lens flex items-center gap-0.5 rounded-full p-1.5">
        {NAV_ITEMS.map((item) => {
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
              <span className="text-[9.5px] font-semibold tracking-[0.01em]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}