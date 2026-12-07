import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import CalcPage from "@/components/laboratorio/CalcPage";
import NumberField from "@/components/laboratorio/NumberField";
import Segmented from "@/components/laboratorio/Segmented";
import ResultGrid from "@/components/laboratorio/ResultGrid";
import BeamDiagram from "@/components/laboratorio/BeamDiagram";
import ReportButton from "@/components/laboratorio/ReportButton";
import { BEAM_TYPES, beamDeflectionMm, fmt, parseNum, solveBeam } from "@/lib/calculos";

export const Route = createFileRoute("/_authed/laboratorio/viga")({
  head: () => ({ meta: [{ title: "Viga biapoiada · Pilaris" }] }),
  component: VigaPage,
});

function VigaPage() {
  const [type, setType] = useState("distribuida");
  const [length, setLength] = useState("6");
  const [q, setQ] = useState("10");
  const [point, setPoint] = useState("50");
  const [pos, setPos] = useState("2");
  const [base, setBase] = useState("20");
  const [height, setHeight] = useState("40");
  const [modulus, setModulus] = useState("25");

  const L = parseNum(length);
  const load = parseNum(q);
  const P = parseNum(point);
  const a = parseNum(pos);
  const b = parseNum(base);
  const h = parseNum(height);
  const E = parseNum(modulus);

  const result = useMemo(() => solveBeam({ L, type, q: load, P, a }), [L, type, load, P, a]);
  const deflection = useMemo(
    () => beamDeflectionMm({ L, type, q: load, P, a, b, h, E }),
    [L, type, load, P, a, b, h, E],
  );

  const ratio = deflection && deflection > 0 ? (L * 1000) / deflection : null;
  const items = result
    ? [
        { label: "Reação Ra", value: fmt(result.Ra), unit: "kN" },
        { label: "Reação Rb", value: fmt(result.Rb), unit: "kN" },
        { label: "Cortante máx.", value: fmt(result.Vmax), unit: "kN" },
        { label: "Momento máx.", value: fmt(result.Mmax), unit: "kN·m" },
        { label: "Posição x", value: fmt(result.xM), unit: "m" },
        { label: "Flecha máx.", value: deflection === null ? "—" : fmt(deflection), unit: "mm" },
      ]
    : [];

  const blocks = result
    ? [
        {
          heading: "Modelo",
          rows: [
            [
              "Tipo de carga",
              type === "distribuida" ? "Distribuída" : type === "centro" ? "Pontual no meio" : "Pontual em a",
            ],
            ["Vão L", `${fmt(L, 2)} m`],
            [
              type === "distribuida" ? "Carga q" : "Carga P",
              type === "distribuida" ? `${fmt(load, 2)} kN/m` : `${fmt(P, 2)} kN`,
            ],
            ...(type === "pontual" ? [["Posição a", `${fmt(a, 2)} m`]] : []),
            ["Seção", `${fmt(b, 0)} × ${fmt(h, 0)} cm`],
            ["Módulo E", `${fmt(E, 0)} GPa`],
          ],
        },
        {
          heading: "Resultados",
          rows: [
            ["Reação Ra", `${fmt(result.Ra, 2)} kN`],
            ["Reação Rb", `${fmt(result.Rb, 2)} kN`],
            ["Cortante máximo", `${fmt(result.Vmax, 2)} kN`],
            ["Momento máximo", `${fmt(result.Mmax, 2)} kN·m`],
            ["Flecha máxima", deflection === null ? "—" : `${fmt(deflection, 2)} mm`],
            ...(ratio ? [["Relação flecha", `L/${fmt(ratio, 0)}`]] : []),
          ],
        },
        {
          heading: "Hipóteses",
          text: "Vínculos ideais, carga estática e seção constante. Flecha pela teoria de Euler-Bernoulli com inércia bruta da seção retangular.",
        },
      ]
    : [];

  return (
    <CalcPage
      title="Viga biapoiada"
      description="Reações de apoio, cortante e momento máximos para carga estática, com flecha estimada pela teoria de viga de Euler-Bernoulli."
    >
      <GlassCard radius="lg" className="space-y-4 p-5">
        <div>
          <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-ink-muted">Tipo de carga</p>
          <Segmented className="mt-2" options={BEAM_TYPES} value={type} onChange={setType} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Vão L" unit="m" value={length} onChange={setLength} />
          {type === "distribuida" ? (
            <NumberField label="Carga q" unit="kN/m" value={q} onChange={setQ} />
          ) : (
            <NumberField label="Carga P" unit="kN" value={point} onChange={setPoint} />
          )}
          {type === "pontual" ? (
            <NumberField label="Posição a" unit="m" value={pos} onChange={setPos} hint="Medida a partir do apoio esquerdo" />
          ) : null}
        </div>
      </GlassCard>

      <GlassCard radius="lg" className="p-5">
        <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Resultados</h2>
        <div className="mt-2">
          <BeamDiagram L={L} type={type} a={a} />
        </div>
        {result ? (
          <ResultGrid items={items} />
        ) : (
          <p className="text-[12.5px] text-ink-muted">
            Informe um vão e uma carga positivos para ver os esforços.
          </p>
        )}
        {result ? (
          <>
            <p className="mt-3 text-[11px] leading-snug text-ink-muted">
              Vínculos ideais, carga estática e seção constante. Não substitui a verificação normativa.
            </p>
            <div className="mt-4">
              <ReportButton
                title="Viga biapoiada"
                subtitle="Reações, esforços e flecha"
                blocks={blocks}
                filename="pilaris-viga"
              />
            </div>
          </>
        ) : null}
      </GlassCard>

      <GlassCard radius="lg" className="space-y-4 p-5">
        <div>
          <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Seção e material</h2>
          <p className="mt-1 text-[11.5px] leading-snug text-ink-muted">
            Usados apenas no cálculo da flecha: seção retangular cheia, material elástico linear.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <NumberField label="Base b" unit="cm" value={base} onChange={setBase} />
          <NumberField label="Altura h" unit="cm" value={height} onChange={setHeight} />
          <NumberField label="Módulo E" unit="GPa" value={modulus} onChange={setModulus} hint="Concreto: 25 a 30" />
        </div>

        {deflection !== null ? (
          <div className="rounded-[16px] border border-ink/10 bg-ink/[0.04] px-3.5 py-3">
            <p className="num text-[13px] font-semibold text-ink">
              δmáx = {fmt(deflection)} mm
              {ratio ? <span className="ml-2 text-[11.5px] font-medium text-ink-muted">L/{fmt(ratio, 0)}</span> : null}
            </p>
            <p className="mt-1 text-[11px] leading-snug text-ink-muted">
              {ratio && ratio < 250
                ? "Flecha acima de L/250: revise a seção."
                : "Referência usual de flecha: L/250 a L/350."}
            </p>
          </div>
        ) : (
          <p className="text-[12.5px] text-ink-muted">Preencha base, altura e módulo para calcular a flecha.</p>
        )}
      </GlassCard>
    </CalcPage>
  );
}