import PilarisMark from "@/components/brand/PilarisMark";
import ThemeToggle from "@/components/theme/ThemeToggle";
import NavBranch from "@/components/layout/NavBranch";
import { MODULES, useActivePath } from "@/lib/navigation";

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

        <nav
          aria-label="Navegação principal"
          className="-mx-1 mt-5 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-1"
        >
          {MODULES.map((item) => (
            <NavBranch key={item.to} item={item} pathname={pathname} />
          ))}
        </nav>

        <div className="mt-3">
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