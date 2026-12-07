import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import CalcPage from "@/components/laboratorio/CalcPage";
import NumberField from "@/components/laboratorio/NumberField";
import Segmented from "@/components/laboratorio/Segmented";
import ResultGrid from "@/components/laboratorio/ResultGrid";
import SectionDiagram from "@/components/laboratorio/SectionDiagram";
import ReportButton from "@/components/laboratorio/ReportButton";
import { SECTION_SHAPES, fmt, parseNum, sectionProps } from "@/lib/calculos";

export const Route = createFileRoute("/_authed/laboratorio/secao")({
  head: () => ({ meta: [{ title: "Seção transversal · Pilaris" }] }),
  component: SecaoPage,
});

function SecaoPage() {
  const [shape, setShape] = useState("retangular");
  const [base, setBase] = useState("20");
  const [height, setHeight] = useState("40");
  const [diameter, setDiameter] = useState("20");
  const [outer, setOuter] = useState("30");

  const b = parseNum(base);
  const h = parseNum(height);
  const d = parseNum(diameter);
  const D = parseNum(outer);

  const props = useMemo(() => sectionProps({ shape, b, h, d, D }), [shape, b, h, d, D]);

  const items = props
    ? [
        { label: "Área", value: fmt(props.area), unit: "cm²" },
        { label: "Inércia Ix", value: fmt(props.Ix), unit: "cm⁴" },
        { label: "Inércia Iy", value: fmt(props.Iy), unit: "cm⁴" },
        { label: "Módulo Wx", value: fmt(props.Wx), unit: "cm³" },
        { label: "Raio i", value: fmt(props.i), unit: "cm" },
      ]
    : [];

  const blocks = props
    ? [
        {
          heading: "Seção",
          rows: [
            ["Forma", shape === "retangular" ? "Retangular" : shape === "circular" ? "Circular" : "Tubular"],
            ...(shape === "retangular" ? [["Base × altura", `${fmt(b, 1)} × ${fmt(h, 1)} cm`]] : []),
            ...(shape === "circular" ? [["Diâmetro", `${fmt(d, 1)} cm`]] : []),
            ...(shape === "tubular" ? [["D × d", `${fmt(D, 1)} × ${fmt(d, 1)} cm`]] : []),
          ],
        },
        {
          heading: "Propriedades",
          rows: [
            ["Área", `${fmt(props.area, 2)} cm²`],
            ["Inércia Ix", `${fmt(props.Ix, 2)} cm⁴`],
            ["Inércia Iy", `${fmt(props.Iy, 2)} cm⁴`],
            ["Módulo Wx", `${fmt(props.Wx, 2)} cm³`],
            ["Raio de giração i", `${fmt(props.i, 2)} cm`],
          ],
        },
        {
          heading: "Hipóteses",
          text: "Seção cheia ou vazada de parede fina, eixos centrais principais. O eixo x é o eixo forte da seção.",
        },
      ]
    : [];

  return (
    <CalcPage
      title="Seção transversal"
      description="Propriedades geométricas de seções cheias e vazadas, em centímetros. O eixo x é o eixo forte."
    >
      <GlassCard radius="lg" className="space-y-4 p-5">
        <div>
          <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-ink-muted">Forma</p>
          <Segmented className="mt-2" options={SECTION_SHAPES} value={shape} onChange={setShape} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {shape === "retangular" ? (
            <>
              <NumberField label="Base b" unit="cm" value={base} onChange={setBase} />
              <NumberField label="Altura h" unit="cm" value={height} onChange={setHeight} />
            </>
          ) : null}

          {shape === "circular" ? (
            <NumberField label="Diâmetro d" unit="cm" value={diameter} onChange={setDiameter} />
          ) : null}

          {shape === "tubular" ? (
            <>
              <NumberField label="Diâmetro externo D" unit="cm" value={outer} onChange={setOuter} />
              <NumberField label="Diâmetro interno d" unit="cm" value={diameter} onChange={setDiameter} />
            </>
          ) : null}
        </div>
      </GlassCard>

      <GlassCard radius="lg" className="p-5">
        <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Resultados</h2>
        <div className="mt-2">
          <SectionDiagram shape={shape} b={b} h={h} d={d} D={D} />
        </div>

        {props ? (
          <>
            <ResultGrid items={items} />
            <div className="mt-4">
              <ReportButton
                title="Seção transversal"
                subtitle="Propriedades geométricas"
                blocks={blocks}
                filename="pilaris-secao"
              />
            </div>
          </>
        ) : (
          <p className="text-[12.5px] text-ink-muted">
            {shape === "tubular"
              ? "O diâmetro interno precisa ser maior que zero e menor que o externo."
              : "Informe dimensões positivas para calcular."}
          </p>
        )}
      </GlassCard>
    </CalcPage>
  );
}