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