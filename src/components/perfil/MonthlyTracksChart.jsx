import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMinutes } from "@/lib/study-metrics";

export const COLORS = ["hsl(var(--ink))", "hsl(var(--chart-2))", "hsl(var(--chart-1))", "hsl(var(--chart-5))", "hsl(var(--chart-4))"];
const TICK = { fill: "currentColor", fontSize: 11, opacity: 0.6 };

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
  const format = metric === "lessons" ? (value) => `${value} ${value === 1 ? "aula" : "aulas"}` : formatMinutes;
  return (
    <>
      <div className="h-[250px] w-full text-ink">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 0, bottom: 0, left: -18 }} barCategoryGap="22%" barGap={2}>
            <CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={0.1} />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={TICK} />
            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip cursor={{ fill: "currentColor", fillOpacity: 0.06 }} content={<Tip format={format} />} />
            {series.map(({ id, title }, i) => (
              <Bar key={id} dataKey={id} name={title} fill={COLORS[i]} radius={[4, 4, 0, 0]} maxBarSize={26} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
        {series.map(({ id, title }, i) => (
          <li key={id} className="flex items-center gap-2 text-[12px] text-ink-soft">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i] }} />
            {title}
          </li>
        ))}
      </ul>
    </>
  );
}