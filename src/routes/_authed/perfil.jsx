import { createFileRoute } from "@tanstack/react-router";
import IdentityCard from "@/components/perfil/IdentityCard";
import EvolutionPanel from "@/components/perfil/EvolutionPanel";
import StatsPanel from "@/components/perfil/StatsPanel";
import AppearancePanel from "@/components/perfil/AppearancePanel";
import { getStudyStats } from "@/lib/server-fns";
import { settleReading } from "@/lib/study-metrics";

export const Route = createFileRoute("/_authed/perfil")({
  head: () => ({ meta: [{ title: "Perfil · Pilaris" }] }),
  loader: async () => {
    const stats = await getStudyStats();
    const activity = settleReading(stats.activity);
    const minutes = activity.reduce((total, item) => total + (item.minutes || 0), 0);
    return { ...stats, activity, totals: { ...stats.totals, minutes } };
  },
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