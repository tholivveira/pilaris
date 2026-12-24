import { cn } from "@/lib/utils";

export default function Segmented({ options, value, onChange, className }) {
  return (
    <div className={cn("flex flex-wrap gap-1 rounded-[22px] bg-ink/[0.06] p-1", className)}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => onChange(option.id)}
          aria-pressed={value === option.id}
          className={cn(
            "min-h-[40px] flex-1 rounded-[18px] px-3 text-[12.5px] font-semibold transition-colors duration-200",
            value === option.id ? "glass-thumb text-ink" : "text-ink-muted hover:text-ink",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}