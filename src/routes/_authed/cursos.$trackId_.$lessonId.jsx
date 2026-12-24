import { createFileRoute, notFound } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import LessonToolbar from "@/components/cursos/LessonToolbar";
import { useFocusMode } from "@/hooks/use-focus-mode";
import LessonArticle from "@/components/cursos/LessonArticle";
import LessonActions from "@/components/cursos/LessonActions";
import { getLesson } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/cursos/$trackId_/$lessonId")({
  validateSearch: (search) => (search.foco === true ? { foco: true } : {}),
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
  const focus = useFocusMode();

  return (
    <div className="space-y-4">
      <LessonToolbar trackId={lesson.track_id} trackTitle={track?.title ?? "Trilha"} focus={focus} />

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
          <LessonArticle content={lesson.content} large={focus.active} />
        </div>
      </GlassCard>

      <LessonActions lesson={lesson} prev={prev} next={next} status={status} />
    </div>
  );
}