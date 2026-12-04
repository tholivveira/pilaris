import { cn } from "@/lib/utils";

/** Treliça geométrica — marca d'água de engenharia do Pilaris. */
export default function TrellisArt({ className }) {
  return (
    <svg
      viewBox="0 0 120 96"
      className={cn("text-brand", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
    >
      <path d="M4 92h112" />
      <path d="M12 92 34 24l22 68M56 92 78 24l22 68" strokeOpacity="0.7" />
      <path d="M34 24h44M12 92h112" strokeOpacity="0.5" />
      <path d="M34 24 78 24 56 92 12 92Z" strokeOpacity="0.35" />
      <path d="M56 92 100 92 78 24Z" strokeOpacity="0.35" />
      <circle cx="34" cy="24" r="2.4" fill="currentColor" stroke="none" />
      <circle cx="78" cy="24" r="2.4" fill="currentColor" stroke="none" />
      <circle cx="12" cy="92" r="2.4" fill="currentColor" stroke="none" />
      <circle cx="56" cy="92" r="2.4" fill="currentColor" stroke="none" />
      <circle cx="100" cy="92" r="2.4" fill="currentColor" stroke="none" />
    </svg>
  );
}