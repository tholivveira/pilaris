import { useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { useAuth } from "@/lib/AuthContext";

const MAX_MB = 5;
const ACTION =
  "inline-flex min-h-[40px] items-center gap-1.5 text-[12.5px] font-semibold text-ink-soft transition-colors hover:text-ink disabled:opacity-50";

/** Foto de perfil em armazenamento privado, com troca e remoção ao lado de `children`. */
export default function ProfilePhoto({ initial, children }) {
  const inputRef = useRef(null);
  const { user, refresh } = useAuth();
  const uri = user?.photo_uri;

  const { data: url } = useQuery({
    queryKey: ["profile-photo", uri],
    queryFn: async () =>
      (await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri, expires_in: 3600 })).signed_url,
    enabled: Boolean(uri),
    staleTime: 50 * 60_000,
  });

  const change = useMutation({
    mutationFn: async (file) => {
      const photo_uri = file ? (await base44.integrations.Core.UploadPrivateFile({ file })).file_uri : "";
      await base44.auth.updateMe({ photo_uri });
      await refresh();
    },
    onSuccess: (_, file) => toast.success(file ? "Foto atualizada." : "Foto removida."),
    onError: () => toast.error("Não foi possível salvar a foto. Tente de novo."),
  });

  const pick = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) toast.error("Escolha uma imagem JPG, PNG ou WebP.");
    else if (file.size > MAX_MB * 1024 * 1024) toast.error(`A imagem precisa ter até ${MAX_MB} MB.`);
    else change.mutate(file);
  };

  return (
    <div className="flex items-center gap-5">
      <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-brand font-heading text-[28px] font-extrabold text-brand-ink">
        {change.isPending ? (
          <Loader2 className="h-6 w-6 animate-spin" strokeWidth={2} />
        ) : uri && url ? (
          <Image src={url} alt="Sua foto de perfil" className="h-20 w-20 object-cover" />
        ) : (
          <span aria-hidden="true">{initial}</span>
        )}
      </span>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="hidden" />
      <div className="min-w-0 flex-1">
        {children}
        <div className="mt-1 flex items-center gap-3">
          <button type="button" className={ACTION} disabled={change.isPending} onClick={() => inputRef.current.click()}>
            <Camera className="h-3.5 w-3.5" strokeWidth={2} />
            {uri ? "Trocar" : "Adicionar foto"}
          </button>
          {uri ? (
            <button type="button" aria-label="Remover foto" className={ACTION} disabled={change.isPending} onClick={() => change.mutate(null)}>
              <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}