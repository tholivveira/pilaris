import ProgressBar from "@/components/glass/ProgressBar";
import { formatMinutes } from "@/lib/study-metrics";

export default function TrackProgressList({ tracks }) {
  if (!tracks.length) {
    return <p className="mt-4 text-[12.5px] text-ink-muted">Nenhuma trilha disponível ainda.</p>;
  }

  return (
    <ul className="mt-4 space-y-4">
      {tracks.map((track) => (
        <li key={track.id}>
          <div className="flex items-baseline justify-between gap-3">
            <p className="min-w-0 truncate font-heading text-[13.5px] font-bold tracking-[-0.01em] text-ink">
              {track.title}
            </p>
            <p className="num shrink-0 text-[12.5px] font-semibold text-ink">{track.progress}%</p>
          </div>
          <ProgressBar value={track.progress} className="mt-2" />
          <p className="mt-1.5 text-[11px] text-ink-muted">
            {track.completed} de {track.total} aulas · {formatMinutes(track.minutes)} dedicados
          </p>
        </li>
      ))}
    </ul>
  );
}