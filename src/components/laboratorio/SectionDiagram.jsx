const SIZE = 104;

export default function SectionDiagram({ shape = "retangular", b = 20, h = 40, d = 20, D = 30 }) {
  const cx = 80;
  const cy = 68;

  if (shape === "retangular") {
    const maxSide = Math.max(b, h) || 1;
    const w = (b / maxSide) * SIZE;
    const hh = (h / maxSide) * SIZE;
    const x = cx - w / 2;
    const y = cy - hh / 2;

    return (
      <svg viewBox="0 0 160 138" className="w-full text-ink" role="img" aria-label="Seção retangular">
        <rect x={x} y={y} width={w} height={hh} fill="hsl(var(--ink) / 0.09)" stroke="currentColor" strokeWidth="1.4" />
        <line x1={x} y1={cy} x2={x + w} y2={cy} stroke="currentColor" strokeWidth="1" strokeDasharray="4 3" opacity="0.5" />
        <line x1={cx} y1={y} x2={cx} y2={y + hh} stroke="currentColor" strokeWidth="1" strokeDasharray="4 3" opacity="0.5" />
        <text x={cx} y={y + hh + 15} textAnchor="middle" fontSize="9" fill="currentColor" className="num">
          b = {b} cm
        </text>
        <text x={x - 7} y={cy + 3} textAnchor="end" fontSize="9" fill="currentColor" className="num">
          h = {h}
        </text>
      </svg>
    );
  }

  const outer = SIZE / 2;
  const inner = shape === "tubular" && D > 0 ? outer * Math.min(d / D, 0.92) : 0;

  return (
    <svg viewBox="0 0 160 138" className="w-full text-ink" role="img" aria-label="Seção circular">
      <circle cx={cx} cy={cy} r={outer} fill="hsl(var(--ink) / 0.09)" stroke="currentColor" strokeWidth="1.4" />
      {inner ? (
        <circle cx={cx} cy={cy} r={inner} fill="hsl(var(--surface-solid))" stroke="currentColor" strokeWidth="1.2" />
      ) : null}
      <line x1={cx} y1={cy - outer} x2={cx} y2={cy + outer} stroke="currentColor" strokeWidth="1" strokeDasharray="4 3" opacity="0.5" />
      <line x1={cx - outer} y1={cy} x2={cx + outer} y2={cy} stroke="currentColor" strokeWidth="1" strokeDasharray="4 3" opacity="0.5" />
      <text x={cx} y={cy + outer + 16} textAnchor="middle" fontSize="9" fill="currentColor" className="num">
        {shape === "tubular" ? `D = ${D} cm` : `d = ${d} cm`}
      </text>
    </svg>
  );
}