import { cn } from "@/lib/utils";

export default function StatStrip({ stats, className }) {
  return (
    <div className={cn("grid grid-cols-3 divide-x divide-ink/10", className)}>
      {stats.map((stat) => (
        <div key={stat.label} className="px-2 text-center">
          <p className="num text-[22px] font-semibold leading-none text-ink">{stat.value}</p>
          <p className="mt-1.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-ink-muted">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}