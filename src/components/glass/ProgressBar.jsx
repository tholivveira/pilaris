import { cn } from "@/lib/utils";

export default function ProgressBar({ value = 0, tone = "brand", className }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-ink/12", className)}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-500 ease-out",
          tone === "accent" ? "bg-brand2" : "bg-brand",
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}