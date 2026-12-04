import { createFileRoute } from "@tanstack/react-router";
import { UserRound } from "lucide-react";
import ComingSoon from "@/components/layout/ComingSoon";

export const Route = createFileRoute("/_authed/perfil")({
  head: () => ({ meta: [{ title: "Perfil · Pilaris" }] }),
  component: PerfilPage,
});

function PerfilPage() {
  return (
    <ComingSoon
      phase="7"
      icon={UserRound}
      title="Seu progresso e aparência"
      description="Nível, XP, sequência de estudo, metas semanais, conquistas e o controle completo de Aparência."
    />
  );
}