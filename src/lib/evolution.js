// Evolução mensal por trilha, no fuso do aluno.
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const SERIES = 5;

const monthKey = (date) => `${date.getFullYear()}-${date.getMonth()}`;

/** Barras por mês das trilhas mais ativas e ritmo de avanço de cada uma no período. */
export function buildEvolution({ tracks, activity }, months, metric) {
  const today = new Date();
  const rows = Array.from({ length: months }, (_, i) => {
    const date = new Date(today.getFullYear(), today.getMonth() - (months - 1 - i), 1);
    return { key: monthKey(date), label: `${MONTHS[date.getMonth()]}/${String(date.getFullYear()).slice(2)}` };
  });
  const byKey = new Map(rows.map((row) => [row.key, row]));
  const sums = new Map(tracks.map((track) => [track.id, { lessons: 0, minutes: 0 }]));

  activity.forEach((item) => {
    const row = byKey.get(monthKey(new Date(item.at)));
    const sum = sums.get(item.track_id);
    if (!row || !sum) return;
    const lessons = item.lesson ? 1 : 0;
    sum.lessons += lessons;
    sum.minutes += item.minutes;
    row[item.track_id] = (row[item.track_id] ?? 0) + (metric === "lessons" ? lessons : item.minutes);
  });

  const active = tracks.map((track) => ({ id: track.id, title: track.title, ...sums.get(track.id), total: track.total }));
  const series = active
    .filter((track) => track[metric] > 0)
    .sort((a, b) => b[metric] - a[metric])
    .slice(0, SERIES);
  rows.forEach((row) => series.forEach(({ id }) => (row[id] ??= 0)));

  const pace = active
    .filter((track) => track.lessons > 0)
    .map((track) => ({ ...track, gain: Math.round((track.lessons / track.total) * 100) }))
    .sort((a, b) => b.gain - a.gain || b.lessons - a.lessons)
    .slice(0, 8);

  return { rows, series, pace };
}