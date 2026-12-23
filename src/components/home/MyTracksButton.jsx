import { Link } from "@tanstack/react-router";
import { ArrowRight, Layers } from "lucide-react";
import { glassButton } from "@/components/glass/GlassButton";
import { cn } from "@/lib/utils";

export default function MyTracksButton({ done = 0, total = 0 }) {
  return (
    <Link to="/cursos" className={cn(glassButton({ variant: "glass", size: "md" }), "flex w-full justify-between px-4")}>
      <span className="flex items-center gap-2">
        <Layers className="h-4 w-4" strokeWidth={1.8} />
        Minhas trilhas
      </span>
      <span className="flex items-center gap-2.5">
        <span className="num text-[11.5px] font-normal text-ink-muted">
          {done} de {total} aulas
        </span>
        <ArrowRight className="h-4 w-4" strokeWidth={2} />
      </span>
    </Link>
  );
}