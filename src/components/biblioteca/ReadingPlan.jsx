import { useState } from "react";
import GlassCard from "@/components/glass/GlassCard";
import ParamSlider from "@/components/laboratorio/ParamSlider";
import ResultGrid from "@/components/laboratorio/ResultGrid";
import { readingDays } from "@/lib/book-pages";
import { formatMinutes } from "@/lib/study-metrics";

const MINUTES_PER_PAGE = 3;

/** Planejador de leitura: páginas por dia viram prazo e data de término. */
export default function ReadingPlan({ pages }) {
  const [perDay, setPerDay] = useState(20);
  const days = readingDays(pages, perDay);
  const end = new Date();
  end.setDate(end.getDate() + days - 1);

  return (
    <GlassCard radius="lg" className="space-y-4 p-5 sm:p-7">
      <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Planeje a leitura</h2>
      <ParamSlider label="Páginas por dia" unit="pág." min={5} max={100} step={5} value={perDay} onChange={setPerDay} />
      <ResultGrid
        items={[
          { label: "Duração", value: days, unit: days === 1 ? "dia" : "dias" },
          { label: "Término", value: end.toLocaleDateString("pt-BR") },
          { label: "Por dia", value: formatMinutes(perDay * MINUTES_PER_PAGE) },
        ]}
      />
      <p className="text-[12px] text-ink-muted">Considera 3 minutos por página e começo hoje. Leitura técnica com exercícios leva mais tempo.</p>
    </GlassCard>
  );
}