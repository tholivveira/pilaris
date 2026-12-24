import { useState } from "react";
import ParamSlider from "@/components/laboratorio/ParamSlider";
import { Label } from "@/components/laboratorio/estrutura/SvgParts";
import { fmt } from "@/lib/calculos";

const TOP = 22;
const BOTTOM = 158;

function StressProfile({ sample }) {
  const peak = Math.max(Math.abs(sample.top), Math.abs(sample.bottom), 1e-6);
  const x = (stress) => 205 + (stress / peak) * 62;
  const crosses = sample.top * sample.bottom < 0;
  const neutral = TOP + ((BOTTOM - TOP) * sample.top) / (sample.top - sample.bottom);
  const area = (stress, y1, y2) => (
    <polygon
      points={`205,${y1} ${x(sample.top === stress ? stress : 0)},${y1} ${x(sample.bottom === stress ? stress : 0)},${y2} 205,${y2}`}
      className={stress > 0 ? "fill-brand2/60" : "fill-ink/60"}
    />
  );

  return (
    <svg viewBox="0 0 330 180" className="w-full" role="img" aria-label="Distribuição de tensões na altura da seção">
      <rect x={34} y={TOP} width={64} height={BOTTOM - TOP} rx={4} strokeWidth={1.6} className="fill-ink/[0.07] stroke-ink-soft" />
      {crosses ? (
        <>
          {area(sample.top, TOP, neutral)}
          {area(sample.bottom, neutral, BOTTOM)}
          <line x1={24} x2={280} y1={neutral} y2={neutral} strokeDasharray="4 4" className="stroke-ink-muted" />
          <Label x={290} y={neutral + 3} className="fill-ink-muted text-[8px]">linha neutra</Label>
        </>
      ) : (
        <polygon
          points={`205,${TOP} ${x(sample.top)},${TOP} ${x(sample.bottom)},${BOTTOM} 205,${BOTTOM}`}
          className={sample.top + sample.bottom > 0 ? "fill-brand2/60" : "fill-ink/60"}
        />
      )}
      <line x1={205} x2={205} y1={TOP} y2={BOTTOM} strokeWidth={1.6} className="stroke-ink" />
      <Label x={205} y={14}>{fmt(sample.top, 2)} MPa</Label>
      <Label x={205} y={174}>{fmt(sample.bottom, 2)} MPa</Label>
    </svg>
  );
}

/** Corte da barra em um ponto: esforços, tensões e deformações específicas nas duas faces. */
export default function SectionProbe({ member, name }) {
  const [ratio, setRatio] = useState(50);
  const sample = member.samples[Math.round((ratio / 100) * (member.samples.length - 1))];
  const strain = (stress) => `${fmt((stress * 1e6) / member.props.E, 3)} ‰`;
  const vertical = name.startsWith("P");
  const rows = [
    ["Normal N", `${fmt(sample.N, 1)} kN`],
    ["Cortante V", `${fmt(sample.V, 1)} kN`],
    ["Momento M", `${fmt(sample.M, 1)} kN·m`],
    [vertical ? "Deformação na 1ª face" : "Deformação no topo", strain(sample.top)],
    [vertical ? "Deformação na 2ª face" : "Deformação na base", strain(sample.bottom)],
    ["Deslocamento", `${fmt(Math.hypot(sample.dx, sample.dy) * 1000, 2)} mm`],
  ];

  return (
    <div className="space-y-3">
      <h2 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Corte em {name}</h2>
      <StressProfile sample={sample} />
      <ParamSlider label={`Posição do corte: ${fmt(sample.pos, 2)} m`} unit="%" min={0} max={100} value={ratio} onChange={setRatio} />
      <dl className="grid grid-cols-2 gap-x-5">
        {rows.map(([label, value]) => (
          <div key={label} className="border-t border-ink/10 py-2">
            <dt className="text-[11.5px] text-ink-muted">{label}</dt>
            <dd className="num text-[13.5px] font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-[11.5px] leading-relaxed text-ink-muted">Laranja é tração; o outro lado é compressão.</p>
    </div>
  );
}