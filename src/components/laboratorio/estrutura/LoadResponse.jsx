import { useMemo, useState } from "react";
import GlassCard from "@/components/glass/GlassCard";
import Notice from "@/components/laboratorio/Notice";
import ParamSlider from "@/components/laboratorio/ParamSlider";
import ResultGrid from "@/components/laboratorio/ResultGrid";
import LoadChart from "@/components/laboratorio/estrutura/LoadChart";
import { fmt } from "@/lib/calculos";
import { SAFETY } from "@/lib/frame/materials";
import { axisEnd, curve, loadResponse } from "@/lib/frame/response";

const TENSION = { label: "Tração", stroke: "stroke-brand2", dot: "bg-brand2" };
const COMPRESSION = { label: "Compressão", stroke: "stroke-ink", dot: "bg-ink" };
const percent = (limit) => (limit ? fmt(limit.factor * 100, 0) : "sem limite");

/** Tensões, deformações e deslocamento de uma barra conforme a carga aplicada cresce. */
export default function LoadResponse({ model, names, selected, onSelect }) {
  const response = useMemo(() => loadResponse(model), [model]);
  const [factor, setFactor] = useState(1);
  const member = response?.members.find((item) => item.id === selected?.id) ?? response?.first;
  const end = member ? axisEnd(member.limit) : 2;
  const points = useMemo(() => (member ? curve(member, end) : []), [member, end]);
  if (!response) return null;

  const now = member.at(Math.min(factor, end));
  const { limit, props } = member;

  return (
    <GlassCard radius="lg" className="space-y-5 p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Resposta à carga aplicada</h2>
          <p className="mt-1 text-[13px] text-ink-soft">Arraste nos gráficos ou use o controle. 100% é a carga do projeto.</p>
        </div>
        <label className="text-[12.5px] font-semibold text-ink-soft">
          Barra
          <select
            value={member.id}
            onChange={(event) => onSelect({ type: "member", id: event.target.value })}
            className="ml-2 h-11 rounded-[14px] border border-ink/15 bg-surface-solid px-3 text-[14px] text-ink"
          >
            {response.members.map((item) => (
              <option key={item.id} value={item.id}>{names.get(item.id)}</option>
            ))}
          </select>
        </label>
      </div>

      {response.applied ? (
        <>
          <ParamSlider label="Carga aplicada" unit="%" min={0} max={end * 100} value={Math.round(now.factor * 100)} onChange={(value) => setFactor(value / 100)} />
          <div className="grid gap-6 md:grid-cols-3">
            <LoadChart
              title="Tensão" unit="MPa" digits={2} points={points} now={now} end={end} onFactor={setFactor} limit={props.limit / SAFETY}
              series={[{ ...TENSION, field: "tension" }, { ...COMPRESSION, field: "compression" }]}
            />
            <LoadChart
              title="Deformação" unit="×10⁻⁶" digits={0} points={points} now={now} end={end} onFactor={setFactor}
              series={[{ ...TENSION, field: "tensionStrain" }, { ...COMPRESSION, field: "compressionStrain" }]}
            />
            <LoadChart
              title="Deslocamento" unit="mm" digits={2} points={points} now={now} end={end} onFactor={setFactor}
              series={[{ ...TENSION, label: "Máximo", field: "displacement" }]}
            />
          </div>
          <ResultGrid
            items={[
              { label: "Uso nesta carga", value: fmt(now.util * 100, 0), unit: "%" },
              { label: `Limite de ${names.get(member.id)}`, value: percent(limit), unit: limit ? `% por ${limit.reason}` : "" },
              { label: "Limite da estrutura", value: percent(response.first.limit), unit: response.first.limit ? `% em ${names.get(response.first.id)}` : "" },
            ]}
          />
          {now.util > 1 ? <Notice tone="warn">Com esta carga, {names.get(member.id)} passa da resistência.</Notice> : null}
          <p className="text-[12px] leading-relaxed text-ink-muted">
            Linha vermelha: resistência dividida por 1,4{props.crack ? ", comparada só com a compressão" : ""}. Pontilhado: carga do projeto. O cálculo é elástico linear, então a rigidez não cai com a fissuração e, acima do limite, as curvas são só uma projeção. O peso próprio fica constante.
          </p>
        </>
      ) : (
        <Notice tone="info">Aplique uma carga em uma barra ou nó para ver as curvas.</Notice>
      )}
    </GlassCard>
  );
}