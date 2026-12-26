import { useState } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import GlassCard from "@/components/glass/GlassCard";
import AnnotatedArticle from "@/components/cursos/AnnotatedArticle";
import LessonToolbar from "@/components/cursos/LessonToolbar";
import LessonActions from "@/components/cursos/LessonActions";
import GoalStrip from "@/components/home/GoalStrip";
import NotesPanel from "@/components/notas/NotesPanel";
import { useFocusMode } from "@/hooks/use-focus-mode";
import { useStudyTimer } from "@/hooks/use-study-timer";
import { useSourceNotes } from "@/hooks/use-notes";
import { getLesson } from "@/lib/server-fns";

const NO_NOTES = [];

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
  useStudyTimer("aula");
  const focus = useFocusMode();
  const [annotating, setAnnotating] = useState(false);
  const { notes } = useSourceNotes(lesson.id);
  const source = { kind: "aula", source_id: lesson.id, source_title: lesson.title, track_id: lesson.track_id };

  return (
    <div className="space-y-4">
      <LessonToolbar
        trackId={lesson.track_id}
        trackTitle={track?.title ?? "Trilha"}
        focus={focus}
        annotating={annotating}
        noteCount={notes.length}
        onAnnotate={() => setAnnotating((value) => !value)}
      />

      <GoalStrip />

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
          <AnnotatedArticle
            key={lesson.id}
            content={lesson.content}
            large={focus.active}
            active={annotating}
            notes={notes.length ? notes : NO_NOTES}
            source={source}
          />
        </div>
      </GlassCard>

      {annotating ? <NotesPanel key={`notas-${lesson.id}`} source={source} /> : null}

      <LessonActions lesson={lesson} prev={prev} next={next} status={status} />
      {annotating ? <div aria-hidden="true" className="h-56" /> : null}
    </div>
  );
}