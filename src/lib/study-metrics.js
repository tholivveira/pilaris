// Métricas de estudo calculadas no navegador, no fuso do aluno.

export const DAILY_GOAL_MIN = 30;

const pad = (value) => String(value).padStart(2, "0");

export function dayKey(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function minutesOn(activity, key) {
  return Math.round(
    activity
      .filter((item) => dayKey(item.at) === key)
      .reduce((total, item) => total + (item.minutes || 0), 0),
  );
}

export const lessonsOn = (activity, key) => activity.filter((item) => item.lesson && dayKey(item.at) === key).length;

export function streakDays(activity) {
  const keys = new Set(activity.map((item) => dayKey(item.at)).filter(Boolean));
  const cursor = new Date();

  if (!keys.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!keys.has(dayKey(cursor))) return 0;
  }

  let streak = 0;
  while (keys.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function buildStats(totals, streak) {
  return [
    { value: `${totals.lessons_done}`, label: "Aulas" },
    { value: totals.avg_score === null ? "—" : `${totals.avg_score}%`, label: "Acertos" },
    { value: streak ? `${streak}d` : "—", label: "Sequência" },
  ];
}

const WEEKDAY_SHORT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

// Série diária dos últimos N dias, no fuso do aluno.
export function dailySeries(activity, days = 14) {
  const today = new Date();
  const series = [];

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const key = dayKey(date);
    series.push({
      key,
      label: WEEKDAY_SHORT[date.getDay()],
      full: `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`,
      minutes: minutesOn(activity, key),
    });
  }

  return series;
}

export function formatMinutes(value) {
  const total = Math.max(0, Math.round(value || 0));
  if (total < 60) return `${total} min`;

  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}