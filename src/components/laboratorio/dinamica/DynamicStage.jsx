import { useMemo, useRef } from "react";
import FrameDrawing from "@/components/laboratorio/estrutura/FrameDrawing";
import { Arrow, Label } from "@/components/laboratorio/estrutura/SvgParts";
import { useSize } from "@/hooks/use-size";
import { fmt } from "@/lib/calculos";
import { frameSamples } from "@/lib/frame/dynamics";
import { deformationFactor, makeView } from "@/lib/frame/view";

const LAYERS = { loads: false, reactions: false, names: true };

export default function DynamicStage({ model, names, sim, frame, time, mode }) {
  const boxRef = useRef(null);
  const size = useSize(boxRef);
  const view = makeView(size, model.nodes);
  const members = useMemo(() => (sim.ok ? frameSamples(sim, frame) : null), [sim, frame]);
  const factor = view && sim.ok ? deformationFactor(view, sim.maxDisp, 34) : 0;
  // Escala fixa durante toda a simulação, para as cores serem comparáveis entre instantes.
  const maxStress = useMemo(() => {
    if (!sim.ok) return 1;
    const step = Math.ceil(sim.frames.length / 40);
    let peak = 0.01;
    for (let k = 0; k < sim.frames.length; k += step) {
      frameSamples(sim, k).forEach(({ samples }) =>
        samples.forEach(({ top, bottom }) => {
          peak = Math.max(peak, Math.abs(top), Math.abs(bottom));
        }),
      );
    }
    return peak;
  }, [sim]);

  return (
    <div ref={boxRef} className="relative h-[360px] overflow-hidden rounded-[22px] border border-ink/10 bg-surface/60 sm:h-[440px]">
      {view ? (
        <svg width={view.width} height={view.height} role="img" aria-label="Estrutura vibrando sob a carga dinâmica" className="absolute inset-0">
          <FrameDrawing view={view} model={model} names={names} members={members} mode={mode} factor={factor} maxStress={maxStress} show={LAYERS} />
          {sim.ok
            ? sim.loadAt(time).map(({ x, y, fx, fy, max }, i) => {
                const px = view.X(x);
                const py = view.Y(y);
                const right = Math.sign(fx);
                const down = Math.sign(fy);
                return (
                  <g key={i}>
                    <Arrow x={px - 14 * right} y={py - 14 * down} dx={(48 * fx) / max} dy={(48 * fy) / max} width={3} className="fill-brand2 stroke-brand2" />
                    {i === 0 && Math.abs(fx + fy) > max * 0.05 ? (
                      <Label x={px + (down ? 12 : -14)} y={py - (down ? 40 * down : 16)} anchor={down ? "start" : "end"} className="fill-brand2">
                        {fmt(Math.abs(fx + fy), 1)}
                      </Label>
                    ) : null}
                  </g>
                );
              })
            : null}
        </svg>
      ) : null}
      {factor ? (
        <p className="num pointer-events-none absolute left-4 top-3 text-[11px] text-ink-muted">
          Movimento ampliado {fmt(factor, 0)}×
        </p>
      ) : null}
    </div>
  );
}