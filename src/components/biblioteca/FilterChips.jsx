import { cn } from "@/lib/utils";

/** Filtro de uma escolha. Tocar na opção ativa desfaz o filtro. */
export default function FilterChips({ label, allLabel, options, value, onChange }) {
  const chip = (active) =>
    cn(
      "inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-3.5 text-[12.5px] font-semibold transition-colors disabled:opacity-40",
      active ? "border-brand bg-brand text-brand-ink" : "border-ink/15 text-ink-soft hover:border-ink/40 hover:text-ink",
    );

  return (
    <div role="group" aria-label={label}>
      <p className="text-[12.5px] font-bold text-ink">{label}</p>
      <div className="-mx-6 mt-2 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        <button type="button" aria-pressed={!value} onClick={() => onChange(undefined)} className={chip(!value)}>
          {allLabel}
        </button>
        {options.map(({ id, count, mark }) => (
          <button
            key={id}
            type="button"
            aria-pressed={value === id}
            disabled={!count && value !== id}
            onClick={() => onChange(value === id ? undefined : id)}
            className={chip(value === id)}
          >
            {mark}
            {id}
            <span className="num text-[11px] opacity-65">{count}</span>
          </button>
        ))}
      </div>
    </div>
  );
}