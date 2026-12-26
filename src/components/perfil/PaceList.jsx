/** Trilhas em ordem de avanço no período, com a comparação do mês atual com o anterior. */
export default function PaceList({ pace }) {
  const top = pace[0].gain || 1;
  return (
    <ol className="mt-5 grid gap-x-8 gap-y-5 md:grid-cols-2">
      {pace.slice(0, 8).map(({ id, title, gain, lessons, total, current, previous }) => (
        <li key={id}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-[13.5px] font-semibold text-ink">{title}</span>
            <span className="num shrink-0 text-[14px] font-semibold text-ink">+{gain}%</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-ink/10">
            <div className={`h-full rounded-full ${gain === pace[0].gain ? "bg-brand2" : "bg-ink"}`} style={{ width: `${(gain / top) * 100}%` }} />
          </div>
          <p className="mt-1.5 text-[12.5px] text-ink-muted">
            {lessons} de {total} aulas. Este mês +{current}%, mês passado +{previous}%.
          </p>
        </li>
      ))}
    </ol>
  );
}