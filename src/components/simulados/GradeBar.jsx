import { cn } from "@/lib/utils";

/** Nota de 0 a 10 em uma régua, com um traço na média pretendida. */
export default function GradeBar({ score, target, className }) {
  return (
    <div className={cn("relative h-3 rounded-full bg-ink/10", className)}>
      <div className="h-full rounded-full bg-brand2 transition-[width] duration-700" style={{ width: `${score}%` }} />
      {target ? (
        <span
          title={`Média pretendida: ${target}`}
          className="absolute -inset-y-1 w-[3px] -translate-x-full rounded-full bg-ink"
          style={{ left: `${target * 10}%` }}
        />
      ) : null}
    </div>
  );
}