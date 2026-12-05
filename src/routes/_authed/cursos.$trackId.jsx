import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ListChecks, Play } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import Chip from "@/components/glass/Chip";
import ProgressBar from "@/components/glass/ProgressBar";
import TrackModules from "@/components/cursos/TrackModules";
import { glassButton } from "@/components/glass/GlassButton";
import { cn } from "@/lib/utils";
import { getTrack } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/cursos/$trackId")({
  loader: async ({ params }) => {
    const data = await getTrack({ data: { id: params.trackId } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData?.track?.title ? `${loaderData.track.title} · Pilaris` : "Trilha · Pilaris" }],
  }),
  component: TrackPage,
});

function groupByModule(lessons) {
  const map = new Map();
  for (const lesson of lessons) {
    const key = lesson.module || "Aulas";
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(lesson);
  }
  return [...map.entries()].map(([name, items]) => ({ name, lessons: items }));
}

function TrackPage() {
  const { track, lessons, completed_count, next_lesson_id, exercise_count } = Route.useLoaderData();
  const total = lessons.length;
  const pct = total ? Math.round((completed_count / total) * 100) : 0;
  const resume = next_lesson_id ?? lessons[0]?.id ?? null;
  const modules = groupByModule(lessons);

  return (
    <div className="space-y-4">
      <Link
        to="/cursos"
        className="inline-flex min-h-[32px] items-center gap-1.5 text-[12px] font-semibold text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
        Cursos
      </Link>

      <GlassCard radius="lg" className="p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <Chip>{track.level}</Chip>
          <Chip tone="neutral">{track.hours ? `${track.hours} h` : `${total} aulas`}</Chip>
        </div>

        <h1 className="display-title mt-3 text-[28px] text-ink sm:text-[34px]">{track.title}</h1>
        <p className="mt-2 max-w-[54ch] text-[13.5px] leading-relaxed text-ink-soft">{track.description}</p>

        <div className="mt-5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-ink-muted">
            <span>
              {completed_count} de {total} aulas concluídas
            </span>
            <span className="num">{pct}%</span>
          </div>
          <ProgressBar value={pct} className="mt-2" />
        </div>

        {resume ? (
          <Link
            to="/cursos/$trackId/$lessonId"
            params={{ trackId: track.id, lessonId: resume }}
            className={cn(glassButton({ size: "md" }), "mt-5 w-full sm:w-auto")}
          >
            <Play className="h-4 w-4" strokeWidth={2} />
            {completed_count ? "Continuar de onde parei" : "Começar a trilha"}
          </Link>
        ) : null}

        <div className="mt-3 flex flex-wrap gap-2">
          {exercise_count ? (
            <Link
              to="/cursos/$trackId/pratica"
              params={{ trackId: track.id }}
              className={cn(glassButton({ variant: "glass", size: "sm" }), "flex-1 sm:flex-none")}
            >
              <ListChecks className="h-4 w-4" strokeWidth={2} />
              Praticar {exercise_count} exercícios
            </Link>
          ) : null}
          <Link
            to="/cursos/simulados"
            className={cn(glassButton({ variant: "quiet", size: "sm" }), "flex-1 sm:flex-none")}
          >
            Simulados
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </div>
      </GlassCard>

      <TrackModules modules={modules} />
    </div>
  );
}