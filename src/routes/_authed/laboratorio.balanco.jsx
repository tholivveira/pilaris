import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import CalcPage from "@/components/laboratorio/CalcPage";
import NumberField from "@/components/laboratorio/NumberField";
import Segmented from "@/components/laboratorio/Segmented";
import ResultGrid from "@/components/laboratorio/ResultGrid";
import CantileverDiagram from "@/components/laboratorio/CantileverDiagram";
import ReportButton from "@/components/laboratorio/ReportButton";
import { CANTILEVER_TYPES, cantileverDeflectionMm, fmt, parseNum, solveCantilever } from "@/lib/calculos";

export const Route = createFileRoute("/_authed/laboratorio/balanco")({
  head: () => ({ meta: [{ title: "Viga em balanço · Pilaris" }] }),
  component: BalancoPage,
});

function BalancoPage() {
  const [type, setType] = useState("distribuida");
  const [length, setLength] = useState("3");
  const [q, setQ] = useState("10");
  const [point, setPoint] = useState("20");
  const [base, setBase] = useState("20");
  const [height, setHeight] = useState("40");
  const [modulus, setModulus] = useState("25");

  const L = parseNum(length);
  const load = parseNum(q);
  const P = parseNum(point);
  const b = parseNum(base);
  const h = parseNum(height);
  const E = parseNum(modulus);

  const result = useMemo(() => solveCantilever({ L, type, q: load, P }), [L, type, load, P]);
  const deflection = useMemo(
    () => cantileverDeflectionMm({ L, type, q: load, P, b, h, E }),
    [L, type, load, P, b, h, E],
  );

  const ratio = deflection && deflection > 0 ? (L * 1000) / deflection : null;
  const items = result
    ? [
        { label: "Reação vertical", value: fmt(result.reaction), unit: "kN" },
        { label: "Momento no engaste", value: fmt(result.Mmax), unit: "kN·m" },
        { label: "Cortante máx.", value: fmt(result.Vmax), unit: "kN" },
        { label: "Flecha na ponta", value: deflection === null ? "—" : fmt(deflection), unit: "mm" },
      ]
    : [];

  const blocks = result
    ? [
        {
          heading: "Modelo",
          rows: [
            ["Tipo de carga", type === "distribuida" ? "Distribuída" : "Pontual na ponta"],
            ["Balanço L", `${fmt(L, 2)} m`],
            [
              type === "distribuida" ? "Carga q" : "Carga P",
              type === "distribuida" ? `${fmt(load, 2)} kN/m` : `${fmt(P, 2)} kN`,
            ],
            ["Seção", `${fmt(b, 0)} × ${fmt(h, 0)} cm`],
            ["Módulo E", `${fmt(E, 0)} GPa`],
          ],
        },
        {
          heading: "Resultados",
          rows: [
            ["Reação vertical", `${fmt(result.reaction, 2)} kN`],
            ["Momento no engaste", `${fmt(result.Mmax, 2)} kN·m`],
            ["Cortante máximo", `${fmt(result.Vmax, 2)} kN`],
            ["Flecha na ponta", deflection === null ? "—" : `${fmt(deflection, 2)} mm`],
            ...(ratio ? [["Relação flecha", `L/${fmt(ratio, 0)}`]] : []),
          ],
        },
        {
          heading: "Hipóteses",
          text: "Engaste perfeito, carga estática e seção constante. Flecha pela teoria de Euler-Bernoulli com inércia bruta da seção retangular.",
        },
      ]
    : [];

  return (
    <CalcPage
      title="Viga em balanço"
      description="Viga engastada em uma extremidade e livre na outra: reação, momento no engaste e flecha na ponta."
    >
      <GlassCard radius="lg" className="space-y-4 p-5">
        <div>
          <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-ink-muted">Tipo de carga</p>
          <Segmented className="mt-2" options={CANTILEVER_TYPES} value={type} onChange={setType} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Balanço L" unit="m" value={length} onChange={setLength} />
          {type === "distribuida" ? (
            <NumberField label="Carga q" unit="kN/m" value={q} onChange={setQ} />
          ) : (
            <NumberField label="Carga P" unit="kN" value={point} onChange={setPoint} />
          )}
        </div>
      </GlassCard>

      <GlassCard radius="lg" className="p-5">
        <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Resultados</h2>
        <div className="mt-2">
          <CantileverDiagram L={L} type={type} />
        </div>
        {result ? (
          <>
            <ResultGrid items={items} />
            <div className="mt-4">
              <ReportButton
                title="Viga em balanço"
                subtitle="Reação, momento no engaste e flecha"
                blocks={blocks}
                filename="pilaris-balanco"
              />
            </div>
          </>
        ) : (
          <p className="text-[12.5px] text-ink-muted">Informe o balanço e a carga para ver os esforços.</p>
        )}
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
              δponta = {fmt(deflection)} mm
              {ratio ? <span className="ml-2 text-[11.5px] font-medium text-ink-muted">L/{fmt(ratio, 0)}</span> : null}
            </p>
            <p className="mt-1 text-[11px] leading-snug text-ink-muted">
              {ratio && ratio < 180
                ? "Flecha acima de L/180: revise a seção."
                : "Referência usual para balanços: L/180 a L/250."}
            </p>
          </div>
        ) : (
          <p className="text-[12.5px] text-ink-muted">Preencha base, altura e módulo para calcular a flecha.</p>
        )}
      </GlassCard>
    </CalcPage>
  );
}