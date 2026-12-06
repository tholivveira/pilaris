import { cn } from "@/lib/utils";

export default function Segmented({ options, value, onChange, className }) {
  return (
    <div className={cn("flex flex-wrap gap-1.5 rounded-[16px] border border-ink/10 bg-ink/[0.04] p-1", className)}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => onChange(option.id)}
          aria-pressed={value === option.id}
          className={cn(
            "min-h-[38px] flex-1 rounded-[12px] px-3 text-[12px] font-semibold transition-colors duration-200",
            value === option.id ? "bg-brand text-brand-ink" : "text-ink-muted hover:text-ink",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}