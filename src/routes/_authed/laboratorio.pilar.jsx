import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import CalcPage from "@/components/laboratorio/CalcPage";
import NumberField from "@/components/laboratorio/NumberField";
import ResultGrid from "@/components/laboratorio/ResultGrid";
import Notice from "@/components/laboratorio/Notice";
import { fmt, parseNum, solveColumn } from "@/lib/calculos";

export const Route = createFileRoute("/_authed/laboratorio/pilar")({
  head: () => ({ meta: [{ title: "Pilar de concreto · Pilaris" }] }),
  component: PilarPage,
});

function PilarPage() {
  const [load, setLoad] = useState("500");
  const [fck, setFck] = useState("25");
  const [fyk, setFyk] = useState("500");
  const [base, setBase] = useState("20");
  const [height, setHeight] = useState("30");

  const column = useMemo(
    () =>
      solveColumn({
        Nk: parseNum(load),
        fck: parseNum(fck),
        fyk: parseNum(fyk),
        b: parseNum(base),
        h: parseNum(height),
      }),
    [load, fck, fyk, base, height],
  );

  const items = column
    ? [
        { label: "Carga de cálculo Nd", value: fmt(column.Nd, 1), unit: "kN" },
        { label: "Área Ac", value: fmt(column.area, 0), unit: "cm²" },
        { label: "Rcc (concreto)", value: fmt(column.concrete, 1), unit: "kN" },
        { label: "As calculado", value: fmt(column.needed), unit: "cm²" },
        { label: "As mínimo", value: fmt(column.minSteel), unit: "cm²" },
        { label: "As adotado", value: fmt(column.adopted), unit: "cm²" },
        { label: "Taxa de armadura", value: fmt(column.ratio), unit: "%" },
        { label: "fcd", value: fmt(column.fcd, 2), unit: "MPa" },
        { label: "fyd", value: fmt(column.fyd, 1), unit: "MPa" },
      ]
    : [];

  return (
    <CalcPage
      title="Pilar de concreto"
      description="Armadura longitudinal de um pilar sob compressão centrada, com os coeficientes de segurança da NBR 6118."
    >
      <GlassCard radius="lg" className="space-y-4 p-5">
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Carga Nk" unit="kN" value={load} onChange={setLoad} />
          <NumberField label="fck" unit="MPa" value={fck} onChange={setFck} hint="C25 a C50" />
          <NumberField label="fyk" unit="MPa" value={fyk} onChange={setFyk} hint="CA-50: 500" />
          <NumberField label="Base b" unit="cm" value={base} onChange={setBase} />
          <NumberField label="Altura h" unit="cm" value={height} onChange={setHeight} />
        </div>
      </GlassCard>

      <GlassCard radius="lg" className="p-5">
        <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Resultados</h2>

        {column ? (
          <>
            <div className="mt-3">
              <ResultGrid items={items} />
            </div>

            <div className="mt-3 space-y-2">
              {column.concreteAlone ? (
                <Notice>
                  O concreto sozinho resiste à carga: prevalece a armadura mínima de <span className="num">0,4%·Ac</span> e{" "}
                  <span className="num">0,15·Nd/fyd</span>.
                </Notice>
              ) : null}
              {column.tooThin ? (
                <Notice tone="warn">Dimensão menor que 19 cm — NBR 6118, item 13.2.3.</Notice>
              ) : null}
              {column.overMax ? (
                <Notice tone="warn">Taxa acima de 8% da seção: aumente as dimensões do pilar.</Notice>
              ) : null}
              <Notice tone="warn">
                Verificação simplificada de compressão centrada, sem excentricidades nem flambagem. Não substitui o
                projeto de um engenheiro.
              </Notice>
            </div>
          </>
        ) : (
          <p className="mt-2 text-[12.5px] text-ink-muted">
            Informe carga, resistências e dimensões positivas para calcular.
          </p>
        )}
      </GlassCard>
    </CalcPage>
  );
}