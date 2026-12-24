import { ArrowDownUp, Ruler } from "lucide-react";
import Segmented from "@/components/laboratorio/Segmented";
import { cn } from "@/lib/utils";
import { ELEMENT_MODES, ELEMENT_VIEWS } from "@/lib/elements3d";

function Toggle({ icon: Icon, label, pressed, onPress }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onPress(!pressed)}
      className={cn(
        "inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[14px] border px-3 text-[12px] font-semibold transition-colors duration-200",
        pressed ? "border-ink/40 bg-ink/10 text-ink" : "border-ink/10 text-ink-muted hover:text-ink",
      )}
    >
      <Icon className="h-4 w-4" strokeWidth={1.8} />
      {label}
    </button>
  );
}

export default function ElementViewPanel({ mode, onMode, viewId, onView, forces, onForces, sizes, onSizes }) {
  return (
    <div className="space-y-2.5 border-t border-ink/10 p-3">
      <Segmented options={ELEMENT_MODES} value={mode} onChange={onMode} />
      <div className="grid gap-2.5 md:grid-cols-2">
        <Segmented options={ELEMENT_VIEWS} value={viewId} onChange={onView} />
        <div className="flex gap-2">
          <Toggle icon={ArrowDownUp} label="Cargas e reações" pressed={forces} onPress={onForces} />
          <Toggle icon={Ruler} label="Cotas" pressed={sizes} onPress={onSizes} />
        </div>
      </div>
      <p className="px-1 text-[11.5px] leading-relaxed text-ink-muted">
        Arraste para girar em qualquer direção. Use a roda ou a pinça para aproximar e dois dedos ou o botão direito para mover.
        {mode === "concreto" ? "" : " Armadura ilustrativa: mostra a disposição típica das barras, sem dimensionamento."}
      </p>
    </div>
  );
}