export default function DiagramPlot({ points, field, factor = 1, label, unit }) {
  const W = 320;
  const H = 88;
  const PAD = 16;
  const values = points.map((point) => point[field] * factor);
  const peak = Math.max(...values.map((value) => Math.abs(value)), 1e-9);
  const baseY = H / 2;
  const usable = H / 2 - PAD;
  const px = (index) => PAD + (index / (points.length - 1)) * (W - PAD * 2);
  const py = (value) => baseY - (value / peak) * usable;

  const line = values.map((value, index) => `${px(index).toFixed(1)},${py(value).toFixed(1)}`).join(" ");
  const area = `${PAD},${baseY} ${line} ${W - PAD},${baseY}`;

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">{label}</p>
        <p className="num text-[11px] font-semibold text-ink">
          {Math.abs(peak).toLocaleString("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}
          <span className="ml-1 text-[9.5px] font-medium text-ink-muted">{unit}</span>
        </p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 w-full text-ink" role="img" aria-label={`Diagrama de ${label}`}>
        <line x1={PAD} y1={baseY} x2={W - PAD} y2={baseY} stroke="currentColor" strokeWidth="1" opacity="0.35" />
        <polygon points={area} fill="hsl(var(--ink) / 0.1)" />
        <polyline points={line} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <line x1={PAD} y1={baseY} x2={PAD} y2={baseY - usable} stroke="currentColor" strokeWidth="1" opacity="0.2" />
        <line x1={W - PAD} y1={baseY} x2={W - PAD} y2={baseY - usable} stroke="currentColor" strokeWidth="1" opacity="0.2" />
      </svg>
    </div>
  );
}