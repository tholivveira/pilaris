import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import CalcPage from "@/components/laboratorio/CalcPage";
import NumberField from "@/components/laboratorio/NumberField";
import ResultGrid from "@/components/laboratorio/ResultGrid";
import Notice from "@/components/laboratorio/Notice";
import PlanGrid from "@/components/laboratorio/PlanGrid";
import ReportButton from "@/components/laboratorio/ReportButton";
import { fmt, parseNum } from "@/lib/calculos";
import { KIND_LABEL, buildPlan } from "@/lib/estruturas";

export const Route = createFileRoute("/_authed/laboratorio/editor")({
  head: () => ({ meta: [{ title: "Editor de estruturas · Pilaris" }] }),
  component: EditorPage,
});

function EditorPage() {
  const [baysX, setBaysX] = useState("3");
  const [spanX, setSpanX] = useState("5");
  const [baysY, setBaysY] = useState("2");
  const [spanY, setSpanY] = useState("4");
  const [load, setLoad] = useState("10");
  const [column, setColumn] = useState("20");
  const [selected, setSelected] = useState("1-1");

  const nx = Math.max(1, Math.round(parseNum(baysX)));
  const ny = Math.max(1, Math.round(parseNum(baysY)));
  const lx = parseNum(spanX);
  const ly = parseNum(spanY);

  const plan = buildPlan({ nx, lx, ny, ly, q: parseNum(load), col: parseNum(column) });
  const node = plan?.nodes.find((item) => item.id === selected) ?? null;

  const items = plan
    ? [
        { label: "Área total", value: fmt(plan.area, 1), unit: "m²" },
        { label: "Carga total", value: fmt(plan.total, 0), unit: "kN" },
        { label: "Pilares", value: String(plan.nodes.length), unit: "un" },
        { label: "Nk máx.", value: fmt(plan.maxLoad, 1), unit: "kN" },
        { label: "σ no pilar", value: fmt(plan.stress, 2), unit: "MPa" },
        { label: "M viga X", value: fmt(plan.beamX.moment, 1), unit: "kN·m" },
      ]
    : [];

  const blocks = plan
    ? [
        {
          heading: "Planta",
          rows: [
            ["Vãos em X", `${nx} × ${fmt(lx, 2)} m`],
            ["Vãos em Y", `${ny} × ${fmt(ly, 2)} m`],
            ["Carga de uso", `${fmt(parseNum(load), 1)} kN/m²`],
            ["Seção do pilar", `${fmt(parseNum(column), 0)} × ${fmt(parseNum(column), 0)} cm`],
          ],
        },
        {
          heading: "Resultados",
          rows: [
            ["Área total", `${fmt(plan.area, 2)} m²`],
            ["Carga total", `${fmt(plan.total, 1)} kN`],
            ["Número de pilares", String(plan.nodes.length)],
            ["Nk máximo", `${fmt(plan.maxLoad, 1)} kN`],
            ["Tensão no pilar", `${fmt(plan.stress, 2)} MPa`],
            ["Momento viga X", `${fmt(plan.beamX.moment, 1)} kN·m`],
            ["Momento viga Y", `${fmt(plan.beamY.moment, 1)} kN·m`],
          ],
        },
        {
          heading: "Hipóteses",
          text: "Pilares nos cruzamentos dos eixos, vigas entre pilares e carga uniformemente distribuída por área. As reações vêm das áreas de influência; o peso próprio não está incluído.",
        },
      ]
    : [];

  return (
    <CalcPage
      title="Editor de estruturas"
      description="Desenhe a planta por eixos e vãos, toque num pilar e veja a carga que desce até a fundação."
    >
      <GlassCard radius="lg" className="space-y-4 p-5">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <NumberField label="Vãos em X" unit="un" value={baysX} onChange={setBaysX} />
          <NumberField label="Vão em X" unit="m" value={spanX} onChange={setSpanX} />
          <NumberField label="Vãos em Y" unit="un" value={baysY} onChange={setBaysY} />
          <NumberField label="Vão em Y" unit="m" value={spanY} onChange={setSpanY} />
          <NumberField label="Carga de uso" unit="kN/m²" value={load} onChange={setLoad} />
          <NumberField label="Pilar" unit="cm" value={column} onChange={setColumn} />
        </div>
      </GlassCard>

      {plan ? (
        <>
          <GlassCard radius="lg" className="p-5">
            <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Planta</h2>
            <div className="mt-2">
              <PlanGrid
                plan={plan}
                nx={nx}
                lx={lx}
                ny={ny}
                ly={ly}
                selected={selected}
                onSelect={setSelected}
              />
            </div>
            {node ? (
              <div className="mt-2 rounded-[16px] border border-ink/10 bg-ink/[0.04] p-3">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-ink-muted">Pilar selecionado</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
                  {KIND_LABEL[node.kind]} · área de influência {fmt(node.tributary, 2)} m² · Nk ={" "}
                  <span className="num font-semibold text-ink">{fmt(node.load, 1)} kN</span>
                </p>
              </div>
            ) : (
              <p className="mt-2 text-[11.5px] text-ink-muted">Toque em um pilar da planta para ver a carga.</p>
            )}
          </GlassCard>

          <GlassCard radius="lg" className="p-5">
            <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Resultados</h2>
            <div className="mt-3">
              <ResultGrid items={items} />
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <div className="rounded-[16px] border border-ink/10 bg-ink/[0.04] p-3">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-ink-muted">Vigas em X</p>
                <p className="num mt-1 text-[12px] text-ink">
                  {fmt(plan.beamX.load, 1)} kN/m · M = {fmt(plan.beamX.moment, 1)} kN·m
                </p>
              </div>
              <div className="rounded-[16px] border border-ink/10 bg-ink/[0.04] p-3">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-ink-muted">Vigas em Y</p>
                <p className="num mt-1 text-[12px] text-ink">
                  {fmt(plan.beamY.load, 1)} kN/m · M = {fmt(plan.beamY.moment, 1)} kN·m
                </p>
              </div>
            </div>
            <div className="mt-3">
              <Notice>
                Carga total de {fmt(plan.total, 0)} kN distribuída em {plan.nodes.length} pilares. O pilar mais
                solicitado recebe {fmt(plan.maxLoad, 1)} kN.
              </Notice>
            </div>
            <div className="mt-4">
              <ReportButton
                title="Editor de estruturas"
                subtitle={`Planta ${nx} × ${ny} vãos · ${fmt(lx, 2)} × ${fmt(ly, 2)} m`}
                blocks={blocks}
                note="Relatório de estudo: os valores não substituem o projeto assinado por engenheiro responsável."
                filename="pilaris-planta"
              />
            </div>
          </GlassCard>
        </>
      ) : (
        <GlassCard radius="lg" className="p-5">
          <Notice tone="warn">Informe vãos, carga e seção de pilar positivos para montar a planta.</Notice>
        </GlassCard>
      )}
    </CalcPage>
  );
}