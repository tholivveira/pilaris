import { Minus, Plus, RotateCcw } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";

/** Controles de zoom e recentralização dos modelos 3D. */
export default function StageControls({ onZoom, onReset }) {
  const actions = [
    { label: "Aproximar", icon: Plus, run: () => onZoom(0.74) },
    { label: "Afastar", icon: Minus, run: () => onZoom(1.35) },
    { label: "Recentralizar vista", icon: RotateCcw, run: onReset },
  ];

  return (
    <div className="absolute right-3 top-3 flex flex-col gap-2">
      {actions.map(({ label, icon: Icon, run }) => (
        <GlassButton key={label} variant="glass" size="icon" aria-label={label} title={label} onClick={run}>
          <Icon className="h-4 w-4" strokeWidth={1.9} />
        </GlassButton>
      ))}
    </div>
  );
}