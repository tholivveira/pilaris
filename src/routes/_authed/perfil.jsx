import { createFileRoute } from "@tanstack/react-router";
import IdentityCard from "@/components/perfil/IdentityCard";
import AppearancePanel from "@/components/perfil/AppearancePanel";

export const Route = createFileRoute("/_authed/perfil")({
  head: () => ({ meta: [{ title: "Perfil · Pilaris" }] }),
  component: PerfilPage,
});

function PerfilPage() {
  const { user } = Route.useRouteContext();

  return (
    <div className="space-y-5">
      <IdentityCard user={user} />
      <AppearancePanel />
    </div>
  );
}