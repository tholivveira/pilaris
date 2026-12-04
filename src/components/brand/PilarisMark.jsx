import { cn } from "@/lib/utils";

/** Coluna grega do Pilaris — quadrado arredondado com o símbolo em negativo. */
export default function PilarisMark({ className, markClassName }) {
  return (
    <span
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-ink text-surface-solid shadow-[0_6px_16px_-8px_rgba(0,0,0,0.7)]",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className={cn("h-[22px] w-[22px]", markClassName)} fill="currentColor">
        <rect x="11" y="5" width="10" height="2.4" rx="1.2" />
        <rect x="8.4" y="9" width="15.2" height="2.4" rx="1.2" />
        <rect x="5.8" y="13" width="20.4" height="2.4" rx="1.2" />
        <rect x="6.4" y="17" width="2.6" height="8.4" rx="0.6" />
        <rect x="11.2" y="17" width="2.6" height="8.4" rx="0.6" />
        <rect x="18.2" y="17" width="2.6" height="8.4" rx="0.6" />
        <rect x="23" y="17" width="2.6" height="8.4" rx="0.6" />
        <path d="M5.4 25.6c7.1 2.4 14.1 2.4 21.2 0v2.2c-7.1 2.5-14.1 2.5-21.2 0z" />
      </svg>
    </span>
  );
}