import { useEffect, useState } from "react";
import { BookOpen, Maximize2, Minimize2, PanelLeft, RefreshCw, Rotate3d } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";

/** Ações do livro: abrir, faces, giro contínuo e tela cheia. */
export default function BookControls({ pose, full, onChange, onFull }) {
  const [canFull, setCanFull] = useState(false);
  useEffect(() => setCanFull(Boolean(document.fullscreenEnabled)), []);

  const face = (side) => onChange({ open: false, spin: false, side: pose.side === side && !pose.open ? "front" : side });
  const icons = [
    { label: pose.side === "back" ? "Ver capa" : "Ver verso", icon: RefreshCw, on: !pose.open && pose.side === "back", run: () => face("back") },
    { label: "Ver lombada", icon: PanelLeft, on: !pose.open && pose.side === "spine", run: () => face("spine") },
    { label: pose.spin ? "Parar giro" : "Girar sozinho", icon: Rotate3d, on: pose.spin, run: () => onChange({ open: false, side: "front", spin: !pose.spin }) },
    ...(canFull ? [{ label: full ? "Sair da tela cheia" : "Tela cheia", icon: full ? Minimize2 : Maximize2, on: full, run: onFull }] : []),
  ];

  return (
    <div className="mt-3 flex items-center justify-center gap-2">
      <GlassButton size="sm" onClick={() => onChange({ open: !pose.open, side: "front", spin: false, spread: 1 })}>
        <BookOpen className="h-4 w-4" strokeWidth={2} />
        {pose.open ? "Fechar livro" : "Abrir livro"}
      </GlassButton>
      {icons.map(({ label, icon: Icon, on, run }) => (
        <GlassButton key={label} variant={on ? "primary" : "glass"} size="icon" aria-label={label} title={label} aria-pressed={on} onClick={run}>
          <Icon className="h-4 w-4" strokeWidth={2} />
        </GlassButton>
      ))}
    </div>
  );
}