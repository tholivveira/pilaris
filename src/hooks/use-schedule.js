import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { createTask, deleteTask, listTasks, listTrackNames, updateTask } from "@/lib/study-fns";

const onError = () => toast.error("Não foi possível salvar no cronograma. Tente de novo.");

/** Atividades entre dois dias. Marcar e mover aparecem na hora e voltam atrás se falharem. */
export function useSchedule(from, to) {
  const client = useQueryClient();
  const load = useServerFn(listTasks);
  const sendCreate = useServerFn(createTask);
  const sendUpdate = useServerFn(updateTask);
  const sendDelete = useServerFn(deleteTask);
  const key = ["tasks", from, to];
  const refresh = () => client.invalidateQueries({ queryKey: ["tasks"] });

  const { data, isPending } = useQuery({ queryKey: key, queryFn: () => load({ data: { from, to } }) });

  const update = useMutation({
    mutationFn: (patch) => sendUpdate({ data: patch }),
    onMutate: async (patch) => {
      await client.cancelQueries({ queryKey: key });
      const before = client.getQueryData(key);
      client.setQueryData(key, (list) => list?.map((task) => (task.id === patch.id ? { ...task, ...patch } : task)));
      return { before };
    },
    onError: (_error, _patch, context) => {
      client.setQueryData(key, context?.before);
      onError();
    },
    onSettled: refresh,
  });

  return {
    tasks: data ?? [],
    isPending,
    update,
    create: useMutation({ mutationFn: (task) => sendCreate({ data: task }), onSuccess: refresh, onError }),
    remove: useMutation({ mutationFn: (id) => sendDelete({ data: { id } }), onSuccess: refresh, onError }),
  };
}

export function useTrackNames() {
  const load = useServerFn(listTrackNames);
  return useQuery({ queryKey: ["track-names"], queryFn: () => load(), staleTime: 10 * 60_000 }).data ?? [];
}