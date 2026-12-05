import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import LessonArticle from "@/components/cursos/LessonArticle";
import LessonActions from "@/components/cursos/LessonActions";
import { getLesson } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/cursos/$trackId_/$lessonId")({
  loader: async ({ params }) => {
    const data = await getLesson({ data: { id: params.lessonId } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData?.lesson?.title ? `${loaderData.lesson.title} · Pilaris` : "Aula · Pilaris" }],
  }),
  component: LessonPage,
});

function LessonPage() {
  const { lesson, track, position, total, prev, next, status } = Route.useLoaderData();

  return (
    <div className="space-y-4">
      <Link
        to="/cursos/$trackId"
        params={{ trackId: lesson.track_id }}
        className="inline-flex min-h-[32px] items-center gap-1.5 text-[12px] font-semibold text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
        {track?.title ?? "Trilha"}
      </Link>

      <GlassCard radius="lg" className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink-muted">
          <span>{lesson.module}</span>
          <span aria-hidden="true">·</span>
          <span className="num">
            Aula {position} de {total}
          </span>
          {lesson.duration_min ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="num">{lesson.duration_min} min</span>
            </>
          ) : null}
        </div>

        <h1 className="display-title mt-3 text-[26px] text-ink sm:text-[32px]">{lesson.title}</h1>

        <div className="mt-6 border-t border-ink/10 pt-6">
          <LessonArticle content={lesson.content} />
        </div>
      </GlassCard>

      <LessonActions lesson={lesson} prev={prev} next={next} status={status} />
    </div>
  );
}