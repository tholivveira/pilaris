import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SectionHeader({ title, to, actionLabel = "Ver todos", className }) {
  return (
    <div className={cn("mb-3 flex min-h-[32px] items-center justify-between gap-3", className)}>
      <h2 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">{title}</h2>
      {to ? (
        <Link
          to={to}
          className="flex min-h-[32px] items-center gap-1 text-[13px] font-semibold text-brand transition-opacity duration-200 hover:opacity-75"
        >
          {actionLabel}
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </Link>
      ) : null}
    </div>
  );
}