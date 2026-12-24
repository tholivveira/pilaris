import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppearance } from "@/components/theme/ThemeProvider";

export default function ThemeToggle({ className }) {
  const { resolvedTheme, toggleTheme } = useAppearance();
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Ativar tema claro" : "Ativar tema escuro"}
      title={isDark ? "Tema claro" : "Tema escuro"}
      className={cn(
        "glass glass-control flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink transition-transform duration-200 hover:scale-[1.04] active:scale-95",
        className,
      )}
    >
      {isDark ? <Sun className="h-[18px] w-[18px]" strokeWidth={1.6} /> : <Moon className="h-[18px] w-[18px]" strokeWidth={1.6} />}
    </button>
  );
}