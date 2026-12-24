import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, X } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";

/** Controles do modo foco: tela cheia e saída (também pela tecla Esc). */
export default function FocusBar({ onExit }) {
  const [full, setFull] = useState(false);
  const exitRef = useRef(onExit);
  exitRef.current = onExit;

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape" && !event.defaultPrevented) exitRef.current();
    };
    const onChange = () => setFull(Boolean(document.fullscreenElement));
    onChange();
    document.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onChange);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, []);

  const toggleFull = () => {
    // Nem todo navegador permite a tela cheia; o modo foco continua ativo de qualquer forma.
    const request = full ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
    request?.catch(() => {});
  };
  const Icon = full ? Minimize2 : Maximize2;
  const label = full ? "Sair da tela cheia" : "Tela cheia";

  return (
    <div className="pointer-events-none sticky top-3 z-30 flex justify-end gap-2">
      <GlassButton variant="glass" size="icon" aria-label={label} title={label} onClick={toggleFull} className="pointer-events-auto">
        <Icon className="h-4 w-4" strokeWidth={2} />
      </GlassButton>
      <GlassButton variant="glass" size="sm" onClick={onExit} className="pointer-events-auto">
        <X className="h-4 w-4" strokeWidth={2} />
        Sair do foco
      </GlassButton>
    </div>
  );
}