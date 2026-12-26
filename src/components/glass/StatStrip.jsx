import { cn } from "@/lib/utils";

export default function StatStrip({ stats, className }) {
  return (
    <div className={cn("grid grid-cols-3 divide-x divide-ink/10", className)}>
      {stats.map((stat) => (
        <div key={stat.label} className="px-2 text-center">
          <p className="num text-[22px] font-semibold leading-none text-ink">{stat.value}</p>
          <p className="mt-2 text-[12.5px] text-ink-muted first-letter:uppercase">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}