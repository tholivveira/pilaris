import { useDeferredValue, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Pause, PenTool, Play } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton, { glassButton } from "@/components/glass/GlassButton";
import CalcPage from "@/components/laboratorio/CalcPage";
import Notice from "@/components/laboratorio/Notice";
import Segmented from "@/components/laboratorio/Segmented";
import DynamicResults from "@/components/laboratorio/dinamica/DynamicResults";
import DynamicStage from "@/components/laboratorio/dinamica/DynamicStage";
import LoadPanel from "@/components/laboratorio/dinamica/LoadPanel";
import TimeChart from "@/components/laboratorio/dinamica/TimeChart";
import PresetPicker from "@/components/laboratorio/estrutura/PresetPicker";
import ProjectExports from "@/components/laboratorio/estrutura/ProjectExports";
import { Slider } from "@/components/ui/slider";
import { usePlayback } from "@/hooks/use-playback";
import { useStructure } from "@/hooks/use-structure";
import { fmt } from "@/lib/calculos";
import { simulateDynamics } from "@/lib/frame/dynamics";
import { DYNAMIC_LOADS, targetMember } from "@/lib/frame/excitation";
import { memberNames } from "@/lib/frame/model";
import { DEFAULT_LOADS } from "@/lib/frame/performance";
import { analyze } from "@/lib/frame/static";

export const Route = createFileRoute("/_authed/laboratorio/dinamica")({
  head: () => ({ meta: [{ title: "Cargas dinâmicas · Pilaris" }] }),
  component: DinamicaPage,
});

const MODES = [
  { id: "tensoes", label: "Tensões" },
  { id: "deformada", label: "Movimento" },
  { id: "M", label: "Momento" },
];
const SPEEDS = [
  { id: 1, label: "Tempo real" },
  { id: 0.25, label: "Lento" },
  { id: 0.05, label: "Muito lento" },
];

function DinamicaPage() {
  const { model, change } = useStructure();
  const [type, setType] = useState("harmonica");
  const [values, setValues] = useState(DEFAULT_LOADS);
  const [picked, setPicked] = useState(null);
  const [damping, setDamping] = useState(5);
  const [realistic, setRealistic] = useState(true);
  const [mode, setMode] = useState("tensoes");
  const [speed, setSpeed] = useState(0.25);

  const load = DYNAMIC_LOADS.find((item) => item.id === type);
  const params = values[type];
  const setParams = (next) => setValues((prev) => ({ ...prev, [type]: next }));
  const names = useMemo(() => memberNames(model), [model]);
  const target = model.members.length ? targetMember(model, picked) : null;

  const input = useDeferredValue(useMemo(() => ({ model, type, ...params, target, damping, realistic }), [model, type, params, target, damping, realistic]));
  const sim = useMemo(() => {
    const check = analyze(input.model);
    return check.ok ? simulateDynamics(input.model, input) : check;
  }, [input]);

  const playback = usePlayback(sim.ok ? sim.duration : 0, speed);
  const frame = sim.ok ? Math.min(sim.frames.length - 1, Math.round((playback.time / sim.duration) * (sim.frames.length - 1))) : 0;

  return (
    <CalcPage
      title="Cargas dinâmicas"
      description="Submeta a estrutura do editor a máquinas, impactos, veículos, vento e sismo, e descubra até onde ela resiste."
    >
      <GlassCard radius="lg" className="space-y-3 p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 max-w-full">
            <PresetPicker onPick={(next) => change(() => next)} />
          </div>
          <Link to="/laboratorio/portico" className={glassButton({ variant: "glass", size: "sm" })}>
            <PenTool className="h-4 w-4" strokeWidth={1.9} />
            Editar estrutura
          </Link>
        </div>
        <DynamicStage model={input.model} names={memberNames(input.model)} sim={sim} frame={frame} time={playback.time} mode={mode} />
        {sim.ok ? (
          <>
            <div className="flex items-center gap-3">
              <GlassButton size="icon" onClick={playback.toggle} aria-label={playback.playing ? "Pausar" : "Iniciar simulação"} className="shrink-0">
                {playback.playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
              </GlassButton>
              <Slider
                aria-label="Instante da simulação"
                data-scrub
                className="h-8 flex-1"
                min={0}
                max={sim.duration}
                step={0.01}
                value={[playback.time]}
                onValueChange={([next]) => playback.seek(next)}
              />
              <span className="num w-[56px] text-right text-[13px] font-semibold text-ink">{fmt(playback.time, 2)} s</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Segmented options={MODES} value={mode} onChange={setMode} />
              <Segmented options={SPEEDS} value={speed} onChange={setSpeed} />
            </div>
          </>
        ) : (
          <Notice tone="warn">{sim.reason}</Notice>
        )}
      </GlassCard>

      <div className="grid items-start gap-5 md:grid-cols-2">
        <GlassCard radius="lg" className="p-5">
          <LoadPanel
            load={load}
            params={params}
            target={target}
            damping={damping}
            names={names}
            frequency={sim.frequencies?.[0]}
            onType={setType}
            onParams={setParams}
            onTarget={setPicked}
            onDamping={setDamping}
            realistic={realistic}
            onRealistic={setRealistic}
          />
        </GlassCard>
        {sim.ok ? (
          <GlassCard radius="lg" className="space-y-6 p-5">
            <TimeChart
              title={sim.monitor.lateral ? "Oscilação lateral no ponto crítico" : "Oscilação vertical no ponto crítico"}
              unit="mm"
              digits={2}
              history={sim.history}
              field="d"
              frame={frame}
              symmetric
            />
            <TimeChart title="Uso da capacidade" unit="%" digits={0} history={sim.history} field="util" factor={100} frame={frame} limit={100} />
          </GlassCard>
        ) : null}
      </div>

      {sim.ok ? (
        <GlassCard radius="lg" className="p-5">
          <DynamicResults sim={sim} names={names} load={load} params={params} realistic={realistic} onApplyLimit={(amp) => setParams({ ...params, amp })} />
        </GlassCard>
      ) : null}

      {sim.ok ? (
        <ProjectExports
          model={model}
          onName={(name) => change((current) => ({ ...current, name }), "name")}
          simulation={{ values, damping, realistic, target }}
        />
      ) : null}
    </CalcPage>
  );
}