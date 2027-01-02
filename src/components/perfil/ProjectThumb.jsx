import { useId } from "react";
import { cn } from "@/lib/utils";

const W = 260;
const H = 150;
const PAD_X = 26;
const PAD_Y = 34;

/** Estrutura guardada no projeto, ou null quando o desenho não pode ser lido. */
export function parseModel(raw) {
  try {
    const model = JSON.parse(raw ?? "");
    return Array.isArray(model?.nodes) && model.nodes.length && Array.isArray(model.members) ? model : null;
  } catch {
    return null;
  }
}

function geometry(model) {
  if (!model.nodes.length) return { members: [], nodes: [], ground: H - 12 };
  const xs = model.nodes.map((node) => node.x);
  const ys = model.nodes.map((node) => node.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  const scale = Math.min((W - PAD_X * 2) / spanX, (H - PAD_Y * 2) / spanY);
  const ox = (W - spanX * scale) / 2;
  const oy = (H - spanY * scale) / 2;
  const place = (node) => ({ x: ox + (node.x - minX) * scale, y: H - (oy + (node.y - minY) * scale) });
  const byId = new Map(model.nodes.map((node) => [node.id, node]));

  return {
    ground: H - oy + 4,
    members: model.members
      .map(({ id, a, b }) => {
        const start = byId.get(a);
        const end = byId.get(b);
        return start && end ? { id, ...place(start), x2: place(end).x, y2: place(end).y } : null;
      })
      .filter(Boolean),
    nodes: [...byId.values()].map((node) => ({ ...place(node), support: node.support })),
  };
}

/** Imagem do projeto: o próprio desenho da estrutura sobre a malha do papel técnico. */
export default function ProjectThumb({ model, className }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const drawing = geometry(parseModel(model) ?? { nodes: [], members: [] });

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Desenho da estrutura do projeto"
      className={cn("h-full w-full", className)}
    >
      <defs>
        <pattern id={`grade-${id}`} width="13" height="13" patternUnits="userSpaceOnUse">
          <path d="M13 0H0V13" fill="none" strokeWidth="1" className="stroke-ink/[0.09]" />
        </pattern>
        <linearGradient id={`luz-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.1" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      <rect width={W} height={H} className="fill-surface-solid" />
      <rect width={W} height={H} fill={`url(#luz-${id})`} className="text-ink" />
      <rect width={W} height={H} fill={`url(#grade-${id})`} />

      {drawing.members.length ? (
        <>
          <line x1="14" x2={W - 14} y1={drawing.ground} y2={drawing.ground} className="stroke-ink/25" strokeWidth="1" strokeDasharray="5 4" />
          {drawing.members.map((member) => (
            <line
              key={member.id}
              x1={member.x}
              y1={member.y}
              x2={member.x2}
              y2={member.y2}
              strokeLinecap="round"
              strokeWidth="3"
              className="stroke-ink"
            />
          ))}
          {drawing.nodes.map((node, index) =>
            node.support ? (
              <circle key={index} cx={node.x} cy={node.y} r={3.4} className="fill-ink" />
            ) : (
              <circle key={index} cx={node.x} cy={node.y} r={2.4} strokeWidth="1.6" className="fill-surface-solid stroke-ink" />
            ),
          )}
        </>
      ) : (
        <g className="fill-ink/15">
          <rect x="86" y="58" width="34" height="70" />
          <rect x="124" y="36" width="46" height="92" />
          <rect x="174" y="70" width="28" height="58" />
          <rect x="60" y="86" width="22" height="42" />
        </g>
      )}
    </svg>
  );
}