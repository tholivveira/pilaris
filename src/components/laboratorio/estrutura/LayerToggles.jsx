import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const LAYERS = [
  { id: "loads", label: "Cargas" },
  { id: "reactions", label: "Reações" },
  { id: "names", label: "Nomes e medidas" },
];

function Toggle({ label, on, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-[12.5px] font-semibold transition-colors",
        on ? "bg-ink/[0.13] text-ink" : "text-ink-muted hover:text-ink",
      )}
    >
      <Check className={cn("h-3.5 w-3.5", on ? "opacity-100" : "opacity-25")} strokeWidth={2.6} />
      {label}
    </button>
  );
}

export default function LayerToggles({ show, onShow, selfWeight, onSelfWeight }) {
  return (
    <div className="flex flex-wrap gap-1">
      {LAYERS.map(({ id, label }) => (
        <Toggle key={id} label={label} on={show[id]} onClick={() => onShow({ ...show, [id]: !show[id] })} />
      ))}
      <Toggle label="Somar peso próprio" on={selfWeight} onClick={() => onSelfWeight(!selfWeight)} />
    </div>
  );
}