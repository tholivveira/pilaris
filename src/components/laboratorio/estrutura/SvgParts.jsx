import { cn } from "@/lib/utils";

export function Label({ x, y, anchor = "middle", className, children }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      strokeWidth={4}
      strokeLinejoin="round"
      style={{ paintOrder: "stroke" }}
      className={cn("num pointer-events-none select-none fill-ink stroke-surface text-[11px] font-semibold", className)}
    >
      {children}
    </text>
  );
}

/** Seta de (x - dx, y - dy) até a ponta em (x, y). */
export function Arrow({ x, y, dx, dy, className, width = 1.6 }) {
  const length = Math.hypot(dx, dy);
  if (length < 3) return null;
  const ux = dx / length;
  const uy = dy / length;
  const head = Math.min(8, length * 0.6);
  const bx = x - ux * head;
  const by = y - uy * head;
  const w = head * 0.45;
  return (
    <g className={cn("fill-ink stroke-ink", className)}>
      <line x1={x - dx} y1={y - dy} x2={bx} y2={by} strokeWidth={width} />
      <polygon points={`${x},${y} ${bx - uy * w},${by + ux * w} ${bx + uy * w},${by - ux * w}`} stroke="none" />
    </g>
  );
}

const hatch = (x, y, half) =>
  Array.from({ length: 6 }, (_, i) => {
    const px = x - half + (i * 2 * half) / 5;
    return <line key={i} x1={px} y1={y} x2={px - 5} y2={y + 6} />;
  });

export function Support({ type, x, y }) {
  if (type === "fixed") {
    return (
      <g className="stroke-ink-soft" strokeWidth={1.4}>
        <line x1={x - 15} y1={y + 5} x2={x + 15} y2={y + 5} strokeWidth={2.6} />
        {hatch(x, y + 6, 14)}
      </g>
    );
  }
  const base = y + 19;
  return (
    <g className="fill-surface stroke-ink-soft" strokeWidth={1.6} strokeLinejoin="round">
      <polygon points={`${x},${y + 4} ${x - 10},${base} ${x + 10},${base}`} />
      {type === "roller" ? (
        <>
          <circle cx={x - 5} cy={base + 4} r={3} />
          <circle cx={x + 5} cy={base + 4} r={3} />
          <line x1={x - 14} y1={base + 8.5} x2={x + 14} y2={base + 8.5} />
        </>
      ) : (
        hatch(x, base, 11)
      )}
    </g>
  );
}

export function Grid({ view }) {
  const from = view.toWorld(0, view.height);
  const to = view.toWorld(view.width, 0);
  const step = view.scale < 14 ? 5 : 1;
  const range = (a, b) => {
    const first = Math.ceil(a / step) * step;
    return Array.from({ length: Math.max(0, Math.floor((b - first) / step) + 1) }, (_, i) => first + i * step);
  };
  return (
    <g className="stroke-ink/[0.07]">
      {range(from.x, to.x).map((x) => (
        <line key={`x${x}`} x1={view.X(x)} x2={view.X(x)} y1={0} y2={view.height} />
      ))}
      {range(from.y, to.y).map((y) => (
        <line key={`y${y}`} y1={view.Y(y)} y2={view.Y(y)} x1={0} x2={view.width} />
      ))}
      <line y1={view.Y(0)} y2={view.Y(0)} x1={0} x2={view.width} className="stroke-ink/25" strokeDasharray="2 5" />
    </g>
  );
}