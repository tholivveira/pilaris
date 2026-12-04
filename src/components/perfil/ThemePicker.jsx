import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppearance } from "@/components/theme/ThemeProvider";

const OPTIONS = [
  { value: "light", label: "Claro", icon: Sun },
  { value: "dark", label: "Escuro", icon: Moon },
  { value: "auto", label: "Automático", icon: Monitor },
];

export default function ThemePicker() {
  const { theme, setTheme } = useAppearance();

  return (
    <div
      role="radiogroup"
      aria-label="Tema da interface"
      className="grid grid-cols-3 gap-1.5 rounded-[18px] border border-ink/10 bg-ink/[0.04] p-1.5"
    >
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setTheme(value)}
            className={cn(
              "flex min-h-[44px] items-center justify-center gap-1.5 rounded-[13px] px-1 text-[12px] font-semibold transition-all duration-200",
              active
                ? "bg-brand text-brand-ink shadow-[0_10px_22px_-16px_var(--brand-glow)]"
                : "text-ink-soft hover:text-ink",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
            <span className="truncate">{label}</span>
          </button>
        );
      })}
    </div>
  );
}