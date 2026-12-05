import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ListChecks } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import ExerciseCard from "@/components/cursos/ExerciseCard";
import { listExercises } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/cursos/$trackId_/pratica")({
  loader: async ({ params }) => {
    const data = await listExercises({ data: { trackId: params.trackId } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData?.track?.title ? `Prática · ${loaderData.track.title} · Pilaris` : "Prática · Pilaris",
      },
    ],
  }),
  component: PraticaPage,
});

function PraticaPage() {
  const { track, exercises } = Route.useLoaderData();

  return (
    <div className="space-y-4">
      <Link
        to="/cursos/$trackId"
        params={{ trackId: track.id }}
        className="inline-flex min-h-[32px] items-center gap-1.5 text-[12px] font-semibold text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
        {track.title}
      </Link>

      <GlassCard radius="lg" className="p-6 sm:p-7">
        <p className="eyebrow inline-flex items-center gap-1.5">
          <ListChecks className="h-3.5 w-3.5" strokeWidth={2.2} />
          Prática passo a passo
        </p>
        <h1 className="display-title mt-3 text-[26px] text-ink sm:text-[32px]">Exercícios resolvidos</h1>
        <p className="mt-2 max-w-[54ch] text-[13.5px] leading-relaxed text-ink-soft">
          Tente resolver no papel antes de abrir a solução. Cada passo aparece quando você pedir, para conferir o
          raciocínio sem perder a própria tentativa.
        </p>
      </GlassCard>

      {exercises.length ? (
        <div className="space-y-4">
          {exercises.map((exercise, index) => (
            <ExerciseCard key={exercise.id} exercise={exercise} index={index + 1} />
          ))}
        </div>
      ) : (
        <p className="py-10 text-center text-[13px] text-ink-muted">Ainda não há exercícios publicados nesta trilha.</p>
      )}
    </div>
  );
}