import { useState } from "react";
import { Check, TriangleAlert } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import CalcPage from "@/components/laboratorio/CalcPage";
import NumberField from "@/components/laboratorio/NumberField";
import Notice from "@/components/laboratorio/Notice";
import ReportButton from "@/components/laboratorio/ReportButton";
import ResultGrid from "@/components/laboratorio/ResultGrid";
import { parseNum } from "@/lib/calculos";
import { LAB_FORMS } from "@/lib/lab-tools";

/** Tela padrão das ferramentas descritas em lab-tools. */
export default function FormulaTool({ id }) {
  const tool = LAB_FORMS[id];
  const [values, setValues] = useState(() => Object.fromEntries(tool.fields.map(({ key, initial }) => [key, initial])));
  const result = tool.solve(Object.fromEntries(tool.fields.map(({ key }) => [key, parseNum(values[key])])));

  const blocks = result && [
    { heading: "Dados", rows: tool.fields.map(({ key, label, unit }) => [label, `${values[key]} ${unit}`.trim()]) },
    { heading: "Resultados", rows: result.items.map((item) => [item.label, `${item.value} ${item.unit ?? ""}`.trim()]) },
    { heading: "Verificações", rows: result.checks.map((check) => [check.ok ? "Atende" : "Revisar", check.text]) },
    { heading: "Hipóteses", text: tool.hypotheses },
  ];

  return (
    <CalcPage title={tool.title} description={tool.description}>
      <GlassCard radius="lg" className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3">
        {tool.fields.map(({ key, label, unit, hint }) => (
          <NumberField
            key={key}
            label={label}
            unit={unit}
            hint={hint}
            value={values[key]}
            onChange={(next) => setValues((current) => ({ ...current, [key]: next }))}
          />
        ))}
      </GlassCard>

      <GlassCard radius="lg" className="space-y-4 p-5">
        <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Resultados</h2>
        {result ? (
          <>
            <ResultGrid items={result.items} />
            <ul className="space-y-2">
              {result.checks.map((check) => {
                const Icon = check.ok ? Check : TriangleAlert;
                return (
                  <li key={check.text} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-ink-soft">
                    <Icon className={check.ok ? "mt-0.5 h-4 w-4 shrink-0 text-ink" : "mt-0.5 h-4 w-4 shrink-0 text-brand2"} strokeWidth={2} />
                    <span>
                      <strong className="font-bold text-ink">{check.ok ? "Atende. " : "Revisar. "}</strong>
                      {check.text}
                    </span>
                  </li>
                );
              })}
            </ul>
            <Notice>{tool.hypotheses}</Notice>
            <ReportButton title={tool.title} subtitle={tool.description} blocks={blocks} filename={`pilaris-${id}`} />
          </>
        ) : (
          <p className="text-[12.5px] text-ink-muted">Revise os dados: há valor ausente ou fora da faixa de cálculo.</p>
        )}
      </GlassCard>
    </CalcPage>
  );
}