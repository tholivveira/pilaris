import { Bar, BarChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { dailySeries } from "@/lib/study-metrics";

function ChartTip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-[12px] border border-ink/10 bg-surface-solid px-2.5 py-1.5">
      <p className="num text-[12px] font-semibold text-ink">{item.minutes} min</p>
      <p className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-ink-muted">{item.full}</p>
    </div>
  );
}

export default function StudyTimeChart({ activity, goal = 30 }) {
  const series = dailySeries(activity);
  const total = series.reduce((sum, day) => sum + day.minutes, 0);

  if (!total) {
    return (
      <div className="mt-3 flex h-[150px] items-center justify-center rounded-[16px] border border-dashed border-ink/15 px-6 text-center">
        <p className="text-[12px] leading-relaxed text-ink-muted">
          Conclua uma aula para começar a registrar seu tempo de estudo.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-3 h-[150px] w-full text-ink">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={series} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap="30%">
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            interval={1}
            tick={{ fill: "currentColor", fontSize: 11.5, opacity: 0.7 }}
          />
          <YAxis hide domain={[0, (max) => Math.max(max || 0, goal) * 1.15]} />
          <Tooltip cursor={{ fill: "currentColor", fillOpacity: 0.06 }} content={<ChartTip />} />
          <ReferenceLine y={goal} stroke="currentColor" strokeOpacity={0.22} strokeDasharray="4 4" />
          <Bar dataKey="minutes" fill="currentColor" fillOpacity={0.9} radius={[3, 3, 0, 0]} maxBarSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}