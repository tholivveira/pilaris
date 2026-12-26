import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { createNote, deleteNote, listNotes, updateNote } from "@/lib/notes-fns";

/** Criar, editar e apagar anotações; toda lista aberta se atualiza. */
export function useNoteActions() {
  const client = useQueryClient();
  const sendCreate = useServerFn(createNote);
  const sendUpdate = useServerFn(updateNote);
  const sendDelete = useServerFn(deleteNote);
  const options = {
    onSuccess: () => client.invalidateQueries({ queryKey: ["notes"] }),
    onError: () => toast.error("Não foi possível salvar a anotação. Tente de novo."),
  };

  return {
    create: useMutation({ mutationFn: (data) => sendCreate({ data }), ...options }),
    update: useMutation({ mutationFn: (data) => sendUpdate({ data }), ...options }),
    remove: useMutation({ mutationFn: (id) => sendDelete({ data: { id } }), ...options }),
  };
}

export function useSourceNotes(sourceId) {
  const load = useServerFn(listNotes);
  const { data, isPending } = useQuery({
    queryKey: ["notes", "source", sourceId],
    queryFn: () => load({ data: { sourceId } }),
  });
  return { notes: data?.items ?? [], isPending };
}