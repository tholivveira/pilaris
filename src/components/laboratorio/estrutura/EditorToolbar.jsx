import { MousePointer2, Redo2, Slash, Trash, Undo2 } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import { cn } from "@/lib/utils";

const BeamIcon = (props) => <Slash {...props} className={cn(props.className, "rotate-45")} />;
const ColumnIcon = (props) => <Slash {...props} className={cn(props.className, "-rotate-45")} />;

export const TOOLS = [
  { id: "select", label: "Selecionar", icon: MousePointer2, hint: "Toque para editar. Arraste um nó para mudar a geometria ou o fundo para navegar." },
  { id: "viga", label: "Viga", icon: BeamIcon, hint: "Arraste na horizontal, ou toque no início e depois no fim." },
  { id: "pilar", label: "Pilar", icon: ColumnIcon, hint: "Arraste na vertical. Um pilar que nasce no chão já recebe engaste." },
  { id: "barra", label: "Inclinada", icon: Slash, hint: "Arraste em qualquer direção para criar telhados e escoras." },
];

export default function EditorToolbar({ tool, onTool, history, onClear }) {
  const actions = [
    { label: "Desfazer", icon: Undo2, run: history.undo, off: !history.canUndo },
    { label: "Refazer", icon: Redo2, run: history.redo, off: !history.canRedo },
    { label: "Limpar desenho", icon: Trash, run: onClear, off: false },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div role="group" aria-label="Ferramentas de desenho" className="flex gap-1 rounded-full bg-ink/[0.06] p-1">
        {TOOLS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tool === id}
            aria-label={label}
            onClick={() => onTool(id)}
            className={cn(
              "flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full px-3 text-[13px] font-semibold transition-colors duration-200 sm:px-4",
              tool === id ? "bg-brand text-brand-ink" : "text-ink-soft hover:text-ink",
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={2} />
            <span className={cn(tool === id ? "inline" : "hidden sm:inline")}>{label}</span>
          </button>
        ))}
      </div>
      <div className="flex gap-1.5">
        {actions.map(({ label, icon: Icon, run, off }) => (
          <GlassButton key={label} variant="glass" size="icon" aria-label={label} title={label} disabled={off} onClick={run}>
            <Icon className="h-4 w-4" strokeWidth={1.9} />
          </GlassButton>
        ))}
      </div>
    </div>
  );
}