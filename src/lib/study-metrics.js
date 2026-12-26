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

/**
 * Ler e depois concluir a mesma aula não conta em dobro: em cada dia vale o maior
 * entre o tempo de leitura e a duração das aulas concluídas.
 */
export function settleReading(activity) {
  const read = new Map();
  const finished = new Map();
  activity.forEach((item) => {
    const sums = item.reading ? read : item.lesson ? finished : null;
    if (!sums) return;
    const key = dayKey(item.at);
    sums.set(key, (sums.get(key) ?? 0) + item.minutes);
  });
  const extra = [...read]
    .map(([key, minutes]) => ({ at: `${key}T12:00:00`, minutes: minutes - (finished.get(key) ?? 0), track_id: null }))
    .filter((item) => item.minutes > 0);
  return [...activity.filter((item) => !item.reading), ...extra];
}

/** Metas do dia e a média delas, que é a força da chama (0 a 1). Meta zero fica de fora. */
export function dailyGoal(activity, goals) {
  const sum = (value) => activity.reduce((total, item) => total + (value(item) || 0), 0);
  const items = [
    { id: "minutes", label: "Tempo de estudo", unit: "min", value: Math.floor(sum((item) => item.minutes)), goal: goals.minutes },
    { id: "lessons", label: "Aulas concluídas", unit: "aulas", value: sum((item) => item.lesson), goal: goals.lessons },
    { id: "calcs", label: "Cálculos no Laboratório", unit: "cálculos", value: sum((item) => item.calcs), goal: goals.calcs },
  ].filter((item) => item.goal > 0);
  const burned = items.reduce((total, item) => total + Math.min(item.value / item.goal, 1), 0) / items.length;
  return { items, burned };
}

/** Metas de cada dia com estudo, do mais recente ao mais antigo, medidas pelos alvos atuais. */
export function goalDays(activity, goals) {
  const days = new Map();
  activity.forEach((item) => {
    const key = dayKey(item.at);
    if (key) days.set(key, [...(days.get(key) ?? []), item]);
  });
  return [...days]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([key, items]) => ({ key, ...dailyGoal(items, goals) }));
}

/** Uso do Laboratório: totais e médias por dia de uso. Null quando não há registro. */
export function labStats(activity) {
  const items = activity.filter((item) => item.calcs !== undefined);
  if (!items.length) return null;
  const days = new Set(items.map((item) => dayKey(item.at))).size;
  const calcs = items.reduce((total, item) => total + item.calcs, 0);
  const minutes = items.reduce((total, item) => total + item.minutes, 0);
  return { days, calcs, minutes, calcsPerDay: calcs / days, minutesPerDay: minutes / days };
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