import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { DAILY_GOAL_MIN } from "@/lib/study-metrics";

/** Metas diárias escolhidas pelo aluno, salvas na conta. */
export function useDailyGoals() {
  const { user, refresh } = useAuth();
  const save = useMutation({
    mutationFn: async ({ minutes, lessons, calcs }) => {
      await base44.auth.updateMe({ daily_goal_min: minutes, daily_goal_lessons: lessons, daily_goal_calcs: calcs });
      await refresh();
    },
    onSuccess: () => toast.success("Metas atualizadas."),
    onError: () => toast.error("Não foi possível salvar as metas. Tente de novo."),
  });

  return {
    minutes: user?.daily_goal_min || DAILY_GOAL_MIN,
    lessons: user?.daily_goal_lessons ?? 1,
    calcs: user?.daily_goal_calcs ?? 3,
    save,
  };
}