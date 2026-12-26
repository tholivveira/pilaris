// Evolução mensal por trilha, no fuso do aluno.
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const MAX_SERIES = 5;

const monthKey = (date) => `${date.getFullYear()}-${date.getMonth()}`;
const percent = (part, total) => (total ? Math.round((part / total) * 100) : 0);

/**
 * Barras por mês e ritmo de cada trilha no período.
 * `metric`: "percent" (parte da trilha concluída), "lessons" ou "minutes".
 * `picked`: trilhas escolhidas; sem ele entram as mais ativas.
 */
export function buildEvolution({ tracks, activity }, months, metric, picked = null) {
  const today = new Date();
  const rows = Array.from({ length: months }, (_, i) => {
    const date = new Date(today.getFullYear(), today.getMonth() - (months - 1 - i), 1);
    return { key: monthKey(date), label: `${MONTHS[date.getMonth()]}/${String(date.getFullYear()).slice(2)}` };
  });
  const column = new Map(rows.map((row, i) => [row.key, i]));
  const empty = () => rows.map(() => 0);
  const byTrack = new Map(tracks.map((track) => [track.id, { lessons: empty(), minutes: empty() }]));

  activity.forEach((item) => {
    const month = column.get(monthKey(new Date(item.at)));
    const sums = byTrack.get(item.track_id);
    if (month === undefined || !sums) return;
    if (item.lesson) sums.lessons[month] += 1;
    sums.minutes[month] += item.minutes || 0;
  });

  const sum = (list) => list.reduce((total, value) => total + value, 0);
  const active = tracks
    .map(({ id, title, total }) => {
      const { lessons, minutes } = byTrack.get(id);
      const monthly = { lessons, minutes, percent: lessons.map((count) => percent(count, total)) }[metric];
      return {
        id,
        title,
        total,
        monthly,
        value: metric === "percent" ? percent(sum(lessons), total) : sum(monthly),
        lessons: sum(lessons),
        gain: percent(sum(lessons), total),
        current: percent(lessons.at(-1), total),
        previous: percent(lessons.at(-2), total),
      };
    })
    .filter((track) => track.value > 0)
    .sort((a, b) => b.value - a.value);

  const series = picked ? active.filter(({ id }) => picked.includes(id)) : active.slice(0, MAX_SERIES);
  series.forEach(({ id, monthly }) => monthly.forEach((value, i) => (rows[i][id] = value)));

  return {
    rows,
    active,
    series,
    pace: active.filter((track) => track.lessons > 0).sort((a, b) => b.gain - a.gain || b.lessons - a.lessons),
  };
}