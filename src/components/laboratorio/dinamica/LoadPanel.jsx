import ParamSlider from "@/components/laboratorio/ParamSlider";
import Segmented from "@/components/laboratorio/Segmented";
import { DYNAMIC_LOADS } from "@/lib/frame/excitation";

const BEHAVIORS = [
  { id: true, label: "Realista" },
  { id: false, label: "Simplificado" },
];

/** Tipo de carga, intensidade, barra atingida e amortecimento. */
export default function LoadPanel({ load, params, target, damping, names, frequency, onType, onParams, onTarget, onDamping, realistic, onRealistic }) {
  const aimed = load.id === "harmonica" || load.id === "impacto";

  return (
    <div className="space-y-4">
      <Segmented options={DYNAMIC_LOADS} value={load.id} onChange={onType} />
      <p className="text-[12.5px] leading-relaxed text-ink-muted">{load.hint}</p>
      <ParamSlider {...load.amp} value={params.amp} onChange={(amp) => onParams({ ...params, amp })} />
      {load.extra ? (
        <ParamSlider {...load.extra} value={params.extra} onChange={(extra) => onParams({ ...params, extra })} />
      ) : null}
      {load.id === "harmonica" && frequency ? (
        <button
          type="button"
          onClick={() => onParams({ ...params, extra: Math.min(load.extra.max, Math.max(load.extra.min, Number(frequency.toFixed(2)))) })}
          className="min-h-[40px] rounded-full bg-ink/[0.07] px-4 text-[12.5px] font-semibold text-ink transition-colors hover:bg-ink/[0.13]"
        >
          Igualar à frequência natural
        </button>
      ) : null}
      <ParamSlider label="Amortecimento" unit="%" min={0.5} max={20} step={0.5} value={damping} onChange={onDamping} />
      <div>
        <p className="mb-2 text-[12.5px] font-semibold text-ink-soft">Comportamento da estrutura</p>
        <Segmented options={BEHAVIORS} value={realistic} onChange={onRealistic} />
        <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">
          {realistic
            ? "Concreto fissurado perde rigidez, a compressão dos pilares amplia o balanço (P-Delta) e o peso aplicado nos nós também vibra."
            : "Concreto sem fissuras, sem P-Delta e sem massa nos nós. Útil para comparar com contas à mão."}
        </p>
      </div>
      {aimed ? (
        <div>
          <p className="mb-2 text-[12.5px] font-semibold text-ink-soft">Barra atingida, no meio do vão</p>
          <Segmented options={[...names].map(([id, label]) => ({ id, label }))} value={target} onChange={onTarget} />
        </div>
      ) : null}
    </div>
  );
}