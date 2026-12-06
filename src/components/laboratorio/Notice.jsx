import { AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Notice({ tone = "info", children }) {
  const Icon = tone === "warn" ? AlertTriangle : Info;

  return (
    <p
      className={cn(
        "flex items-start gap-2 rounded-[14px] border px-3 py-2.5 text-[11.5px] leading-snug",
        tone === "warn" ? "border-brand2/40 bg-brand2/10 text-ink-soft" : "border-ink/10 bg-ink/[0.04] text-ink-muted",
      )}
    >
      <Icon className="mt-[1px] h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
      <span>{children}</span>
    </p>
  );
}