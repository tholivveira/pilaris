import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMinutes } from "@/lib/study-metrics";

// Série monocromática: cada trilha é um tom de tinta, do mais forte ao mais leve.
export const COLORS = [
  "hsl(var(--ink))",
  "hsl(var(--ink) / 0.62)",
  "hsl(var(--ink) / 0.42)",
  "hsl(var(--ink) / 0.28)",
  "hsl(var(--ink) / 0.16)",
];
const TICK = { fill: "currentColor", fontSize: 12, opacity: 0.7 };
const FORMATS = {
  percent: (value) => `${value}%`,
  lessons: (value) => `${value} ${value === 1 ? "aula" : "aulas"}`,
  minutes: formatMinutes,
};

function Tip({ active, payload, label, format }) {
  const items = payload?.filter((item) => item.value > 0) ?? [];
  if (!active || !items.length) return null;
  return (
    <div className="rounded-[12px] border border-ink/10 bg-surface-solid px-3 py-2">
      <p className="text-[11.5px] font-semibold text-ink-muted">{label}</p>
      {items.map((item) => (
        <p key={item.dataKey} className="mt-1 flex items-center gap-2 text-[12px] text-ink">
          <span className="h-2 w-2 rounded-full" style={{ background: item.fill }} />
          {item.name}
          <span className="num ml-auto pl-3 font-semibold">{format(item.value)}</span>
        </p>
      ))}
    </div>
  );
}

/** Barras agrupadas: um grupo por mês, uma cor por trilha. */
export default function MonthlyTracksChart({ rows, series, metric }) {
  const format = FORMATS[metric];
  return (
    <div className="h-[270px] w-full text-ink">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 0, bottom: 0, left: -12 }} barCategoryGap="22%" barGap={2}>
          <CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={0.1} />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={TICK} />
          <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={TICK} unit={metric === "percent" ? "%" : ""} />
          <Tooltip cursor={{ fill: "currentColor", fillOpacity: 0.06 }} content={<Tip format={format} />} />
          {series.map(({ id, title }, i) => (
            <Bar key={id} dataKey={id} name={title} fill={COLORS[i]} radius={[4, 4, 0, 0]} maxBarSize={28} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}