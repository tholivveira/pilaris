import { dayKey } from "@/lib/study-metrics";

export const addDays = (date, amount) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);

/** Segunda-feira da semana da data. */
export const weekStart = (date) => addDays(date, -((date.getDay() + 6) % 7));

export const weekDays = (start) =>
  Array.from({ length: 7 }, (_, index) => {
    const date = addDays(start, index);
    return {
      key: dayKey(date),
      name: date.toLocaleDateString("pt-BR", { weekday: "long" }).replace("-feira", ""),
      number: date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
    };
  });