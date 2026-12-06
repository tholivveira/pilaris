import { Link } from "@tanstack/react-router";
import { BookOpen, Box, Compass, Ruler } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";

const SHORTCUTS = [
  { to: "/laboratorio/viga", label: "Viga biapoiada", hint: "Reações e momento", icon: Ruler },
  { to: "/laboratorio/secao", label: "Seção transversal", hint: "Área e inércia", icon: Box },
  { to: "/biblioteca", label: "Biblioteca", hint: "Livros e normas", icon: BookOpen },
  { to: "/carreira", label: "Carreira", hint: "Estágio e CREA", icon: Compass },
];

export default function ShortcutGrid() {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {SHORTCUTS.map(({ to, label, hint, icon: Icon }) => (
        <GlassCard
          key={label}
          as={Link}
          to={to}
          className="group flex min-h-[104px] flex-col justify-between p-4 transition-transform duration-200 hover:scale-[1.02]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-[12px] border border-ink/10 bg-ink/5 text-brand">
            <Icon className="h-[17px] w-[17px]" strokeWidth={1.7} />
          </span>
          <span>
            <span className="block font-heading text-[13.5px] font-bold tracking-[-0.01em] text-ink">{label}</span>
            <span className="mt-0.5 block text-[11px] text-ink-muted">{hint}</span>
          </span>
        </GlassCard>
      ))}
    </div>
  );
}