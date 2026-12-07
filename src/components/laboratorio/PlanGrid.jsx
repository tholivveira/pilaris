import { fmt } from "@/lib/calculos";

export default function PlanGrid({ plan, nx, lx, ny, ly, selected, onSelect }) {
  if (!plan) return null;

  const W = 320;
  const H = 240;
  const PAD = 40;
  const totalX = Math.max(nx * lx, 0.1);
  const totalY = Math.max(ny * ly, 0.1);
  const scale = Math.min((W - PAD * 2) / totalX, (H - PAD * 2) / totalY);
  const originX = (W - totalX * scale) / 2;
  const originY = H / 2 + (totalY * scale) / 2;
  const sx = (x) => originX + x * scale;
  const sy = (y) => originY - y * scale;

  const node = plan.nodes.find((item) => item.id === selected);
  const tributary = node
    ? {
        x: (node.i === 0 ? 0 : node.i * lx - lx / 2) * scale + originX,
        w: (node.i === 0 || node.i === nx ? lx / 2 : lx) * scale,
        y: sy(node.j === ny ? ny * ly - ly / 2 : node.j * ly + ly / 2),
        h: (node.j === 0 || node.j === ny ? ly / 2 : ly) * scale,
      }
    : null;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full text-ink" role="img" aria-label="Planta estrutural">
      {Array.from({ length: ny + 1 }, (_, j) => (
        <line
          key={`h-${j}`}
          x1={sx(0)}
          y1={sy(j * ly)}
          x2={sx(nx * lx)}
          y2={sy(j * ly)}
          stroke="currentColor"
          strokeWidth="1.4"
          opacity="0.55"
        />
      ))}
      {Array.from({ length: nx + 1 }, (_, i) => (
        <line
          key={`v-${i}`}
          x1={sx(i * lx)}
          y1={sy(0)}
          x2={sx(i * lx)}
          y2={sy(ny * ly)}
          stroke="currentColor"
          strokeWidth="1.4"
          opacity="0.55"
        />
      ))}

      {tributary ? (
        <rect
          x={tributary.x}
          y={tributary.y}
          width={tributary.w}
          height={tributary.h}
          fill="hsl(var(--ink) / 0.1)"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="4 3"
          opacity="0.85"
        />
      ) : null}

      {plan.nodes.map((item) => {
        const active = item.id === selected;
        return (
          <g key={item.id} onClick={() => onSelect(item.id)} className="cursor-pointer">
            <circle cx={sx(item.x)} cy={sy(item.y)} r="11" fill="transparent" />
            <rect
              x={sx(item.x) - (active ? 5 : 4)}
              y={sy(item.y) - (active ? 5 : 4)}
              width={active ? 10 : 8}
              height={active ? 10 : 8}
              fill={active ? "hsl(var(--ink))" : "hsl(var(--ink) / 0.75)"}
              rx="1"
            />
          </g>
        );
      })}

      <text x={W / 2} y={H - 10} textAnchor="middle" fontSize="8.5" fill="currentColor" className="num" opacity="0.7">
        {nx} × {fmt(lx, 1)} m = {fmt(totalX, 1)} m
      </text>
      <text
        x={12}
        y={H / 2}
        textAnchor="middle"
        fontSize="8.5"
        fill="currentColor"
        className="num"
        opacity="0.7"
        transform={`rotate(-90 12 ${H / 2})`}
      >
        {ny} × {fmt(ly, 1)} m = {fmt(totalY, 1)} m
      </text>
    </svg>
  );
}