import { Legend, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts";
import { PROFILE_AXES } from "@/lib/carreiras";

const SERIES = [
  { color: "hsl(var(--brand))", dash: undefined },
  { color: "hsl(var(--brand2))", dash: undefined },
  { color: "hsl(var(--ink-muted))", dash: "5 4" },
];

export default function CompareRadar({ careers }) {
  const data = PROFILE_AXES.map(({ key, label }) => ({
    label,
    ...Object.fromEntries(careers.map((career) => [career.id, career.profile[key]])),
  }));

  return (
    <div className="h-[340px] w-full sm:h-[400px]" role="img" aria-label="Gráfico comparando o perfil das áreas selecionadas">
      <ResponsiveContainer>
        <RadarChart data={data} outerRadius="66%">
          <PolarGrid stroke="hsl(var(--ink) / 0.18)" />
          <PolarAngleAxis dataKey="label" tick={{ fill: "hsl(var(--ink-soft))", fontSize: 11 }} />
          <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
          {careers.map((career, index) => (
            <Radar
              key={career.id}
              name={career.title}
              dataKey={career.id}
              stroke={SERIES[index].color}
              strokeWidth={2}
              strokeDasharray={SERIES[index].dash}
              fill={SERIES[index].color}
              fillOpacity={0.1}
            />
          ))}
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}