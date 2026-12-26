import { createFileRoute } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import StatStrip from "@/components/glass/StatStrip";
import SectionHeader from "@/components/glass/SectionHeader";
import HomeHero from "@/components/home/HomeHero";
import ActiveCourseCard from "@/components/home/ActiveCourseCard";
import ShelfPickCard from "@/components/home/ShelfPickCard";
import DailyGoalCard from "@/components/home/DailyGoalCard";
import ShortcutGrid from "@/components/home/ShortcutGrid";
import RankingCard from "@/components/home/RankingCard";
import MyTracksButton from "@/components/home/MyTracksButton";
import TodayPlan from "@/components/home/TodayPlan";
import { getDashboard, getRanking } from "@/lib/server-fns";
import { buildStats, streakDays } from "@/lib/study-metrics";

export const Route = createFileRoute("/_authed/")({
  loader: async () => {
    const [dashboard, ranking] = await Promise.all([getDashboard(), getRanking()]);
    return { ...dashboard, ranking };
  },
  head: () => ({
    meta: [
      { title: "Início · Pilaris" },
      { name: "description", content: "Seu painel de estudos em Engenharia Civil: aulas, leituras e meta do dia." },
    ],
  }),
  component: InicioPage,
});

function InicioPage() {
  const { totals, active, activity, reading, ranking } = Route.useLoaderData();
  const streak = streakDays(activity);
  const stats = buildStats(totals, streak);

  const nextLesson = active?.next ?? null;
  const continueTo = nextLesson ? "/cursos/$trackId/$lessonId" : "/cursos";
  const continueParams = nextLesson ? { trackId: active.id, lessonId: nextLesson.id } : undefined;

  return (
    <div className="space-y-6 pb-2">
      <div className="rise">
        <HomeHero continueTo={continueTo} continueParams={continueParams} />
      </div>

      <GlassCard radius="md" className="rise px-2 py-4" style={{ animationDelay: "60ms" }}>
        <StatStrip stats={stats} />
      </GlassCard>

      <div className="rise" style={{ animationDelay: "90ms" }}>
        <MyTracksButton done={totals.lessons_done} total={totals.lessons_total} />
      </div>

      <div className="grid gap-6 md:grid-cols-2 md:gap-5">
        <div className="space-y-6">
          <section className="rise" style={{ animationDelay: "110ms" }}>
            <SectionHeader title={active?.progress ? "Em andamento" : "Próxima trilha"} to="/cursos" />
            <ActiveCourseCard course={active} />
          </section>
          {reading ? (
            <section className="rise" style={{ animationDelay: "150ms" }}>
              <SectionHeader title="Da sua estante" to="/biblioteca" />
              <ShelfPickCard book={reading} />
            </section>
          ) : null}
        </div>

        <div className="space-y-6">
          <section className="rise" style={{ animationDelay: "190ms" }}>
            <SectionHeader title="Seu dia" />
            <DailyGoalCard streak={streak} />
          </section>

          <section className="rise" style={{ animationDelay: "210ms" }}>
            <SectionHeader title="Plano de hoje" to="/cronograma" />
            <TodayPlan />
          </section>
        </div>
      </div>

      <section className="rise" style={{ animationDelay: "230ms" }}>
        <SectionHeader title="Ranking geral" />
        <RankingCard ranking={ranking} />
      </section>

      <section className="rise" style={{ animationDelay: "270ms" }}>
        <SectionHeader title="Atalhos" />
        <ShortcutGrid />
      </section>
    </div>
  );
}