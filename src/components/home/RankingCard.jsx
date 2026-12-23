import GlassCard from "@/components/glass/GlassCard";
import { cn } from "@/lib/utils";

function Row({ entry }) {
  return (
    <li
      className={cn(
        "flex items-center gap-3 rounded-[14px] px-2.5 py-2",
        entry.is_me && "bg-ink/[0.07] ring-1 ring-ink/10",
      )}
    >
      <span className="num w-5 shrink-0 text-[12px] font-semibold text-ink-muted">{entry.position}</span>
      <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ink">
        {entry.name}
        {entry.is_me ? (
          <span className="ml-1.5 align-middle text-[9px] font-bold uppercase tracking-[0.14em] text-ink-muted">
            você
          </span>
        ) : null}
      </span>
      <span className="num w-11 shrink-0 text-right text-[12.5px] text-ink-soft">{entry.tracks_completed}</span>
      <span className="num w-12 shrink-0 text-right text-[12.5px] font-semibold text-ink">
        {entry.best_score === null ? "—" : `${entry.best_score}%`}
      </span>
    </li>
  );
}

export default function RankingCard({ ranking }) {
  const { entries, me, total } = ranking;
  const showMe = Boolean(me?.position) && !entries.some((entry) => entry.is_me);

  return (
    <GlassCard radius="md" className="p-4 sm:p-5">
      {entries.length ? (
        <>
          <div className="flex items-center gap-3 px-2.5 text-[9px] font-bold uppercase tracking-[0.14em] text-ink-muted">
            <span className="w-5 shrink-0">#</span>
            <span className="flex-1">Estudante</span>
            <span className="w-11 shrink-0 text-right">Trilhas</span>
            <span className="w-12 shrink-0 text-right">Nota</span>
          </div>

          <ul className="mt-1.5 space-y-1">
            {entries.map((entry) => (
              <Row key={entry.id} entry={entry} />
            ))}
          </ul>

          {showMe ? (
            <div className="mt-2 border-t border-ink/10 pt-2">
              <ul>
                <Row entry={me} />
              </ul>
            </div>
          ) : null}

          <p className="mt-3 px-2.5 text-[10.5px] leading-relaxed text-ink-muted">
            Ordenado por trilhas concluídas e melhor nota nos simulados · {total}{" "}
            {total === 1 ? "estudante no ranking" : "estudantes no ranking"}
          </p>
        </>
      ) : (
        <p className="text-[12.5px] leading-relaxed text-ink-muted">
          Ainda não há pontuações. Conclua uma aula ou um simulado para aparecer no ranking.
        </p>
      )}
    </GlassCard>
  );
}