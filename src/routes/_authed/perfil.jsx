import { createFileRoute } from "@tanstack/react-router";
import IdentityCard from "@/components/perfil/IdentityCard";
import EvolutionPanel from "@/components/perfil/EvolutionPanel";
import StatsPanel from "@/components/perfil/StatsPanel";
import AppearancePanel from "@/components/perfil/AppearancePanel";
import { getStudyStats } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/perfil")({
  head: () => ({ meta: [{ title: "Perfil · Pilaris" }] }),
  loader: () => getStudyStats(),
  component: PerfilPage,
});

function PerfilPage() {
  const { user } = Route.useRouteContext();
  const stats = Route.useLoaderData();

  return (
    <div className="space-y-5">
      <IdentityCard user={user} />
      <StatsPanel stats={stats} userName={user?.full_name || user?.email?.split("@")[0]} />
      <EvolutionPanel stats={stats} />
      <AppearancePanel />
    </div>
  );
}