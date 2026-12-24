import { useState } from "react";
import { LayoutGrid } from "lucide-react";
import NavBranch from "@/components/layout/NavBranch";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MODULES, useActivePath } from "@/lib/navigation";

/** Menu com todos os módulos e ferramentas, para telas sem a barra lateral. */
export default function ModulesMenu() {
  const [open, setOpen] = useState(false);
  const pathname = useActivePath();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Abrir todos os módulos"
          className="glass glass-control flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full text-ink transition-transform duration-200 active:scale-95 sm:px-4 lg:hidden"
        >
          <LayoutGrid className="h-[18px] w-[18px]" strokeWidth={1.6} />
          <span className="hidden text-[13px] font-semibold sm:inline">Módulos</span>
        </button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="flex w-full max-w-[400px] flex-col gap-0 border-0 bg-surface-solid p-0 sm:max-w-[400px]"
      >
        <SheetHeader className="border-b border-ink/10 px-5 py-4 text-left">
          <SheetTitle className="font-heading text-[15px] font-extrabold tracking-[-0.02em] text-ink">
            Todos os módulos
          </SheetTitle>
          <SheetDescription className="text-[11.5px] text-ink-muted">Vá direto para qualquer ferramenta</SheetDescription>
        </SheetHeader>
        <nav aria-label="Todos os módulos" className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-3 pb-8">
          {MODULES.map((item) => (
            <NavBranch key={item.to} item={item} pathname={pathname} expanded onNavigate={() => setOpen(false)} />
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}