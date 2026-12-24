import { cn } from "@/lib/utils";
import { Label } from "@/components/laboratorio/estrutura/SvgParts";
import { fmt } from "@/lib/calculos";

const HALF = 9;
const LAYERS = [1, 0.5, 0, -0.5, -1];
const path = (points) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** Barra pintada fibra a fibra: laranja traciona, claro comprime, vermelho passa da resistência. */
function StressBands({ points, samples, nx, ny, maxStress }) {
  const cells = [];
  for (let i = 0; i < samples.length - 1; i += 1) {
    const j = i + 1;
    for (let layer = 0; layer < 4; layer += 1) {
      const upper = LAYERS[layer] * HALF;
      const lower = LAYERS[layer + 1] * HALF;
      const share = (LAYERS[layer] + LAYERS[layer + 1] + 2) / 4;
      const mean = (key) => (samples[i][key] + samples[j][key]) / 2;
      const stress = mean("bottom") + (mean("top") - mean("bottom")) * share;
      const over = Math.max(samples[i].util, samples[j].util) > 1 && (layer === 0 || layer === 3);
      const corner = ([x, y], offset) => `${(x + nx * offset).toFixed(1)},${(y + ny * offset).toFixed(1)}`;
      cells.push(
        <polygon
          key={`${i}-${layer}`}
          points={`${corner(points[i], upper)} ${corner(points[j], upper)} ${corner(points[j], lower)} ${corner(points[i], lower)}`}
          fillOpacity={over ? 1 : 0.08 + 0.92 * Math.min(1, Math.abs(stress) / maxStress)}
          className={over ? "fill-destructive" : stress > 0 ? "fill-brand2" : "fill-ink"}
        />,
      );
    }
  }
  return cells;
}

/** Diagrama desenhado sobre a barra; o momento fica do lado tracionado. */
function Diagram({ line, samples, nx, ny, field, peak }) {
  const scale = (field === "M" ? -44 : 44) / peak;
  const curve = samples.map((item, i) => [line[i][0] + nx * item[field] * scale, line[i][1] + ny * item[field] * scale]);
  const top = samples.reduce((best, item, i) => (Math.abs(item[field]) > Math.abs(samples[best][field]) + 1e-6 ? i : best), 0);
  const value = samples[top][field];
  const [x, y] = curve[top];
  const side = Math.sign(value * scale) || 1;
  return (
    <>
      <path d={`${path(line)}${path([...curve].reverse()).replace("M", "L")}Z`} className="fill-brand2/20" />
      <path d={path(curve)} fill="none" strokeWidth={1.8} className="stroke-brand2" />
      {Math.abs(value) > 0.05 ? (
        <Label x={x + nx * side * 16} y={y + ny * side * 12 + 4} className="fill-brand2">
          {fmt(value, 1)}
        </Label>
      ) : null}
    </>
  );
}

export default function MemberShape({ view, samples, mode, factor, peak, maxStress, selected }) {
  const first = samples[0];
  const last = samples.at(-1);
  const line = samples.map((item) => [view.X(item.x), view.Y(item.y)]);
  const bent = samples.map((item) => [view.X(item.x + item.dx * factor), view.Y(item.y + item.dy * factor)]);
  const length = Math.hypot(last.x - first.x, last.y - first.y);
  // Normal da face superior, já no sentido dos pixels.
  const nx = -(last.y - first.y) / length;
  const ny = -(last.x - first.x) / length;
  const bars = mode === "tensoes" || mode === "deformada";

  return (
    <g>
      {bars ? (
        <path d={path(line)} fill="none" strokeWidth={1.2} strokeDasharray="4 5" className="stroke-ink-muted" />
      ) : null}
      {selected ? (
        <path
          d={path(bars ? bent : line)}
          fill="none"
          strokeWidth={mode === "tensoes" ? 26 : 14}
          strokeLinecap="round"
          className="stroke-ink/15"
        />
      ) : null}
      {mode === "tensoes" ? (
        <StressBands points={bent} samples={samples} nx={nx} ny={ny} maxStress={maxStress} />
      ) : (
        <path
          d={path(bars ? bent : line)}
          fill="none"
          strokeWidth={5}
          strokeLinecap="round"
          className={cn(samples.some((item) => item.util > 1) ? "stroke-destructive" : "stroke-ink")}
        />
      )}
      {!bars && peak > 1e-6 ? <Diagram line={line} samples={samples} nx={nx} ny={ny} field={mode} peak={peak} /> : null}
    </g>
  );
}