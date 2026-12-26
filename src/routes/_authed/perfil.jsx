import { createFileRoute } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import IdentityCard from "@/components/perfil/IdentityCard";
import TrackProgressList from "@/components/perfil/TrackProgressList";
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
      <GlassCard radius="lg" className="p-5 sm:p-7">
        <h2 className="font-heading text-[20px] font-extrabold tracking-[-0.02em] text-ink">Progresso por trilha</h2>
        <TrackProgressList tracks={stats.tracks} />
      </GlassCard>
      <AppearancePanel />
    </div>
  );
}