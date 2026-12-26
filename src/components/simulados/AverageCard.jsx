import GlassCard from "@/components/glass/GlassCard";
import ExportButtons from "@/components/simulados/ExportButtons";
import GradeBar from "@/components/simulados/GradeBar";
import { grade } from "@/lib/quiz";

/** Média geral do aluno e as últimas notas. */
export default function AverageCard({ average, count, recent, onExport }) {
  if (average === null) {
    return (
      <GlassCard radius="lg" className="flex flex-col justify-center p-6 sm:p-7">
        <h2 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Sua média</h2>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">Ela aparece aqui depois do seu primeiro simulado.</p>
      </GlassCard>
    );
  }

  return (
    <GlassCard radius="lg" className="p-6 sm:p-7">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Sua média</h2>
          <p className="mt-1 text-[12.5px] text-ink-muted">
            {count} {count === 1 ? "simulado feito" : "simulados feitos"}
          </p>
        </div>
        <p className="num text-[44px] font-semibold leading-none text-ink">{grade(average)}</p>
      </div>
      <GradeBar score={average} className="mt-4" />
      <ul className="mt-5 space-y-2">
        {recent.slice(0, 3).map((item) => (
          <li key={item.id} className="flex items-baseline justify-between gap-3 text-[13px] text-ink-soft">
            <span className="min-w-0 truncate">{item.title}</span>
            <span className="shrink-0 text-ink-muted">
              <span className="num font-semibold text-ink">{grade(item.score)}</span>
              {item.target ? ` / meta ${item.target}` : ""}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-5">
        <ExportButtons onExport={onExport} />
      </div>
    </GlassCard>
  );
}