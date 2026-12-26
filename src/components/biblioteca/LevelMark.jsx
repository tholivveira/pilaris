import { ScrollText } from "lucide-react";
import { cn } from "@/lib/utils";
import { LEVELS } from "@/lib/shelves";

const HEIGHTS = ["h-1.5", "h-2.5", "h-3.5"];

/** Nível em barras: uma para fundamentos, três para avançado. Normas têm ícone próprio. */
export default function LevelMark({ level, className }) {
  if (level === "Normas") return <ScrollText role="img" aria-label="Normas" className={cn("h-3.5 w-3.5", className)} strokeWidth={2} />;
  const filled = LEVELS.indexOf(level) + 1;
  if (!filled) return null;

  return (
    <span role="img" aria-label={`Nível: ${level}`} title={level} className={cn("inline-flex h-3.5 items-end gap-[2px]", className)}>
      {HEIGHTS.map((height, index) => (
        <span key={height} className={cn("w-[3px] rounded-full bg-current", height, index >= filled && "opacity-25")} />
      ))}
    </span>
  );
}