import { fmt } from "@/lib/calculos";
import { cn } from "@/lib/utils";

const W = 300;
const H = 150;

/** Curva em função da carga. Tocar ou arrastar no gráfico escolhe a carga. */
export default function LoadChart({ title, unit, digits, points, series, now, end, limit, onFactor }) {
  const top = Math.max(1e-6, limit ?? 0, ...points.flatMap((point) => series.map(({ field }) => point[field]))) * 1.08;
  const x = (factor) => (factor / end) * W;
  const y = (value) => H - (value / top) * H;

  const pick = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const share = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    onFactor(Math.round(share * end * 100) / 100);
  };

  return (
    <div className="min-w-0">
      <h3 className="text-[13px] font-semibold text-ink-soft">
        {title} <span className="num text-[11px] text-ink-muted">({unit})</span>
      </h3>
      <div className="mt-1 flex min-h-[24px] flex-wrap gap-x-4">
        {series.map(({ field, label, dot }) => (
          <span key={field} className="flex items-center gap-1.5 text-[12px] text-ink-muted">
            <span aria-hidden="true" className={cn("h-2 w-2 rounded-full", dot)} />
            {label}
            <span className="num text-[14px] font-semibold text-ink">{fmt(now[field], digits)}</span>
          </span>
        ))}
      </div>
      <div
        className="relative mt-2 h-[150px] cursor-ew-resize touch-pan-y border-b border-l border-ink/25"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          pick(event);
        }}
        onPointerMove={(event) => event.buttons && pick(event)}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full" role="img" aria-label={`${title} em função da carga`}>
          {limit ? (
            <line x1={0} x2={W} y1={y(limit)} y2={y(limit)} strokeDasharray="6 5" vectorEffect="non-scaling-stroke" className="stroke-destructive" />
          ) : null}
          <line x1={x(1)} x2={x(1)} y1={0} y2={H} strokeDasharray="2 4" vectorEffect="non-scaling-stroke" className="stroke-ink/40" />
          <line x1={x(now.factor)} x2={x(now.factor)} y1={0} y2={H} vectorEffect="non-scaling-stroke" className="stroke-ink/60" />
          {series.map(({ field, stroke }) => (
            <polyline
              key={field}
              points={points.map((point) => `${x(point.factor).toFixed(1)},${y(point[field]).toFixed(1)}`).join(" ")}
              fill="none"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
              className={stroke}
            />
          ))}
        </svg>
        {series.map(({ field, dot }) => (
          <span
            key={field}
            aria-hidden="true"
            className={cn("absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-surface-solid", dot)}
            style={{ left: `${(now.factor / end) * 100}%`, top: `${(1 - now[field] / top) * 100}%` }}
          />
        ))}
      </div>
      <div className="num mt-1.5 flex justify-between text-[11px] text-ink-muted">
        <span>0%</span>
        <span>{fmt(end * 50, 0)}%</span>
        <span>{fmt(end * 100, 0)}%</span>
      </div>
    </div>
  );
}