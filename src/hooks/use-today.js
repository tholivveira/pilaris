import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useDailyGoals } from "@/hooks/use-daily-goals";
import { getToday } from "@/lib/session-fns";
import { dailyGoal, dayKey, settleReading } from "@/lib/study-metrics";

export const todayKey = (date) => ["today", date];

/** Progresso das metas de hoje, compartilhado entre o Início, as aulas e o Laboratório. */
export function useToday() {
  const load = useServerFn(getToday);
  const goals = useDailyGoals();
  const now = new Date();
  const date = dayKey(now);
  const since = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const { data } = useQuery({ queryKey: todayKey(date), queryFn: () => load({ data: { date, since } }) });
  return dailyGoal(settleReading(data ?? []), goals);
}