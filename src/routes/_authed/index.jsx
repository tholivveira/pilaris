import { createFileRoute } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import StatStrip from "@/components/glass/StatStrip";
import SectionHeader from "@/components/glass/SectionHeader";
import HomeHero from "@/components/home/HomeHero";
import ActiveCourseCard from "@/components/home/ActiveCourseCard";
import ContinueReadingCard from "@/components/home/ContinueReadingCard";
import DailyGoalCard from "@/components/home/DailyGoalCard";
import ShortcutGrid from "@/components/home/ShortcutGrid";
import { activeCourse, currentReading, dailyGoal, studyStats } from "@/components/home/homeSampleData";

export const Route = createFileRoute("/_authed/")({
  head: () => ({
    meta: [
      { title: "Início · Pilaris" },
      { name: "description", content: "Seu painel de estudos em Engenharia Civil: aulas, leituras e meta do dia." },
    ],
  }),
  component: InicioPage,
});

function InicioPage() {
  return (
    <div className="space-y-6 pb-2">
      <div className="rise">
        <HomeHero />
      </div>

      <GlassCard radius="md" className="rise px-2 py-4" style={{ animationDelay: "60ms" }}>
        <StatStrip stats={studyStats} />
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-5">
        <section className="rise" style={{ animationDelay: "110ms" }}>
          <SectionHeader title="Em andamento" to="/cursos" />
          <ActiveCourseCard course={activeCourse} />
        </section>

        <div className="space-y-6">
          <section className="rise" style={{ animationDelay: "150ms" }}>
            <SectionHeader title="Continue lendo" to="/biblioteca" />
            <ContinueReadingCard book={currentReading} />
          </section>

          <section className="rise" style={{ animationDelay: "190ms" }}>
            <DailyGoalCard goal={dailyGoal} />
          </section>
        </div>
      </div>

      <section className="rise" style={{ animationDelay: "230ms" }}>
        <SectionHeader title="Atalhos" />
        <ShortcutGrid />
      </section>
    </div>
  );
}