import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Pause, Play } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import CalcPage from "@/components/laboratorio/CalcPage";
import NumberField from "@/components/laboratorio/NumberField";
import Segmented from "@/components/laboratorio/Segmented";
import ResultGrid from "@/components/laboratorio/ResultGrid";
import Notice from "@/components/laboratorio/Notice";
import DiagramPlot from "@/components/laboratorio/DiagramPlot";
import SimulationBeam from "@/components/laboratorio/SimulationBeam";
import ReportButton from "@/components/laboratorio/ReportButton";
import { Slider } from "@/components/ui/slider";
import { fmt, parseNum } from "@/lib/calculos";
import { SIM_LOADS, SIM_SYSTEMS, simulate } from "@/lib/simulacao";

export const Route = createFileRoute("/_authed/laboratorio/simulacao")({
  head: () => ({ meta: [{ title: "Simulações de carregamento · Pilaris" }] }),
  component: SimulacaoPage,
});

const SYSTEM_LABEL = { biapoiada: "Viga biapoiada", balanco: "Viga em balanço" };
const LOAD_LABEL = { distribuida: "Carga distribuída", pontual: "Carga pontual" };

function SimulacaoPage() {
  const [system, setSystem] = useState("biapoiada");
  const [load, setLoad] = useState("distribuida");
  const [span, setSpan] = useState("6");
  const [q, setQ] = useState("20");
  const [point, setPoint] = useState("50");
  const [base, setBase] = useState("20");
  const [height, setHeight] = useState("50");
  const [modulus, setModulus] = useState("25");
  const [percent, setPercent] = useState(100);
  const [playing, setPlaying] = useState(false);

  const sim = simulate({
    system,
    load,
    L: parseNum(span),
    q: parseNum(q),
    P: parseNum(point),
    b: parseNum(base),
    h: parseNum(height),
    E: parseNum(modulus),
  });

  useEffect(() => {
    if (!playing) return undefined;
    const start = performance.now();
    let frame = 0;
    const tick = (now) => {
      const ratio = Math.min((now - start) / 1600, 1);
      setPercent(Math.round(ratio * 100));
      if (ratio < 1) frame = requestAnimationFrame(tick);
      else setPlaying(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const k = percent / 100;
  const loadValue = load === "distribuida" ? `${fmt(parseNum(q), 1)} kN/m` : `${fmt(parseNum(point), 1)} kN`;

  const items = sim
    ? [
        { label: "Momento máx.", value: fmt(sim.Mmax * k, 1), unit: "kN·m" },
        { label: "Cortante máx.", value: fmt(sim.Vmax * k, 1), unit: "kN" },
        { label: "Flecha", value: fmt(sim.deltaMm * k, 1), unit: "mm" },
        ...sim.support.map((item) => ({ label: item.label, value: fmt(item.value * k, 1), unit: item.unit })),
      ]
    : [];

  const blocks = sim
    ? [
        {
          heading: "Modelo",
          rows: [
            ["Sistema", SYSTEM_LABEL[system]],
            ["Carregamento", LOAD_LABEL[load]],
            ["Vão L", `${fmt(parseNum(span), 2)} m`],
            ["Carga aplicada", loadValue],
            ["Seção", `${fmt(parseNum(base), 0)} × ${fmt(parseNum(height), 0)} cm`],
            ["Módulo E", `${fmt(parseNum(modulus), 0)} GPa`],
          ],
        },
        {
          heading: "Resultados com a carga total",
          rows: [
            ...sim.support.map((item) => [item.label, `${fmt(item.value, 2)} ${item.unit}`]),
            ["Momento máximo", `${fmt(sim.Mmax, 2)} kN·m`],
            ["Cortante máximo", `${fmt(sim.Vmax, 2)} kN`],
            ["Flecha máxima", `${fmt(sim.deltaMm, 1)} mm`],
            ["Limite L/250", `${fmt(sim.limitMm, 1)} mm`],
          ],
        },
        {
          heading: "Hipóteses",
          text: "Elasticidade linear, seção constante e pequenas deformações. A flecha considera E e a inércia bruta da seção retangular, sem fissuração nem fluência.",
        },
      ]
    : [];

  return (
    <CalcPage
      title="Simulações de carregamento"
      description="Aplique a carga aos poucos e acompanhe a deformada, o momento e o cortante do elemento."
    >
      <GlassCard radius="lg" className="space-y-4 p-5">
        <div className="space-y-2">
          <Segmented options={SIM_SYSTEMS} value={system} onChange={setSystem} />
          <Segmented options={SIM_LOADS} value={load} onChange={setLoad} />
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <NumberField label="Vão L" unit="m" value={span} onChange={setSpan} />
          {load === "distribuida" ? (
            <NumberField label="Carga q" unit="kN/m" value={q} onChange={setQ} />
          ) : (
            <NumberField label="Carga P" unit="kN" value={point} onChange={setPoint} />
          )}
          <NumberField label="Base b" unit="cm" value={base} onChange={setBase} />
          <NumberField label="Altura h" unit="cm" value={height} onChange={setHeight} />
          <NumberField label="Módulo E" unit="GPa" value={modulus} onChange={setModulus} />
        </div>
      </GlassCard>

      {sim ? (
        <>
          <GlassCard radius="lg" className="p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Carregamento</h2>
              <span className="num text-[13px] font-semibold text-ink">{percent}%</span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <GlassButton
                variant="glass"
                size="icon"
                className="h-10 w-10 shrink-0"
                aria-label={playing ? "Pausar simulação" : "Animar carregamento"}
                onClick={() => {
                  if (playing) {
                    setPlaying(false);
                  } else {
                    setPercent(0);
                    setPlaying(true);
                  }
                }}
              >
                {playing ? <Pause className="h-4 w-4" strokeWidth={1.9} /> : <Play className="h-4 w-4" strokeWidth={1.9} />}
              </GlassButton>
              <Slider
                value={[percent]}
                min={0}
                max={100}
                step={1}
                className="flex-1"
                onValueChange={(next) => {
                  setPlaying(false);
                  setPercent(next[0]);
                }}
              />
            </div>
            <div className="mt-4">
              <SimulationBeam
                system={system}
                load={load}
                L={parseNum(span)}
                points={sim.points}
                deltaMm={sim.deltaMm}
                factor={k}
              />
            </div>
          </GlassCard>

          <GlassCard radius="lg" className="p-5">
            <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Resultados</h2>
            <div className="mt-3">
              <ResultGrid items={items} />
            </div>
            <div className="mt-3">
              <Notice tone={sim.deltaMm > sim.limitMm ? "warn" : "info"}>
                {sim.deltaMm > sim.limitMm
                  ? `Flecha de ${fmt(sim.deltaMm, 1)} mm acima do limite de L/250 (${fmt(sim.limitMm, 1)} mm) com a carga total.`
                  : `Flecha de ${fmt(sim.deltaMm, 1)} mm dentro do limite de L/250 (${fmt(sim.limitMm, 1)} mm).`}
              </Notice>
            </div>
            <div className="mt-4">
              <ReportButton
                title="Simulação de carregamento"
                subtitle={`${SYSTEM_LABEL[system]} · ${LOAD_LABEL[load]}`}
                blocks={blocks}
                note="Relatório de estudo: os valores não substituem o projeto assinado por engenheiro responsável."
                filename="pilaris-simulacao"
              />
            </div>
          </GlassCard>

          <GlassCard radius="lg" className="space-y-4 p-5">
            <DiagramPlot points={sim.points} field="m" factor={k} label="Momento fletor" unit="kN·m" />
            <DiagramPlot points={sim.points} field="v" factor={k} label="Esforço cortante" unit="kN" />
          </GlassCard>
        </>
      ) : (
        <GlassCard radius="lg" className="p-5">
          <Notice tone="warn">Informe vão, seção e carga positivos para simular.</Notice>
        </GlassCard>
      )}
    </CalcPage>
  );
}