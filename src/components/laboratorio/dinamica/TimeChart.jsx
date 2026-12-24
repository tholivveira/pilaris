import { fmt } from "@/lib/calculos";

const W = 600;
const H = 120;

/** Série no tempo com o instante atual marcado e, se houver, uma linha de limite. */
export default function TimeChart({ title, unit, digits = 1, history, field, factor = 1, frame, limit, symmetric = false }) {
  const values = history.map((item) => item[field] * factor);
  const peak = Math.max(...values.map(Math.abs), limit ?? 0, 1e-6) * 1.12;
  const total = history.at(-1).t || 1;
  const x = (t) => (t / total) * W;
  const y = (value) => (symmetric ? H / 2 - (value / peak) * (H / 2) : H - (value / peak) * H);
  const line = history.map((item, i) => `${i ? "L" : "M"}${x(item.t).toFixed(1)} ${y(values[i]).toFixed(1)}`).join("");
  const now = history[frame];

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[13px] font-semibold text-ink-soft">{title}</h3>
        <span className="num text-[15px] font-semibold text-ink">
          {fmt(values[frame], digits)} <span className="text-[11px] text-ink-muted">{unit}</span>
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="mt-2 h-[104px] w-full overflow-visible" role="img" aria-label={title}>
        <line x1={0} x2={W} y1={y(0)} y2={y(0)} vectorEffect="non-scaling-stroke" className="stroke-ink/20" />
        {limit ? (
          <line x1={0} x2={W} y1={y(limit)} y2={y(limit)} strokeDasharray="6 5" vectorEffect="non-scaling-stroke" className="stroke-destructive" />
        ) : null}
        <path d={line} fill="none" strokeWidth={1.6} vectorEffect="non-scaling-stroke" className="stroke-ink" />
        <line x1={x(now.t)} x2={x(now.t)} y1={0} y2={H} strokeWidth={2} vectorEffect="non-scaling-stroke" className="stroke-brand2" />
      </svg>
    </div>
  );
}