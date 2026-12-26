import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search, X } from "lucide-react";

export default function BookSearch({ value: applied }) {
  const navigate = useNavigate();
  const [value, setValue] = useState(applied ?? "");

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed === (applied ?? "")) return;
    const timer = setTimeout(() => {
      navigate({ to: "/biblioteca", search: (current) => ({ ...current, q: trimmed || undefined }), replace: true });
    }, 350);
    return () => clearTimeout(timer);
  }, [value, applied, navigate]);

  return (
    <div className="glass flex items-center gap-2 rounded-full px-4">
      <Search className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.8} aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Buscar por título, autor ou estante"
        aria-label="Buscar na biblioteca"
        className="h-12 min-w-0 flex-1 bg-transparent text-[13.5px] text-ink placeholder:text-ink-muted focus:outline-none"
      />
      {value ? (
        <button
          type="button"
          onClick={() => setValue("")}
          aria-label="Limpar busca"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors hover:text-ink"
        >
          <X className="h-4 w-4" strokeWidth={2} />
        </button>
      ) : null}
    </div>
  );
}