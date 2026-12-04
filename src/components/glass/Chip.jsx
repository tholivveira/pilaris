import { cn } from "@/lib/utils";

const TONES = {
  brand: "border-brand/35 bg-brand/10 text-brand",
  accent: "border-brand2/40 bg-brand2/10 text-brand2",
  neutral: "border-ink/15 bg-ink/5 text-ink-soft",
};

export default function Chip({ tone = "brand", className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em]",
        TONES[tone] ?? TONES.brand,
        className,
      )}
    >
      {children}
    </span>
  );
}