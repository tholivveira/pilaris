import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import StatStrip from "@/components/glass/StatStrip";
import TrackCard from "@/components/cursos/TrackCard";
import { glassButton } from "@/components/glass/GlassButton";
import { cn } from "@/lib/utils";
import { listTracks } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/cursos/")({
  loader: () => listTracks(),
  head: () => ({
    meta: [
      { title: "Cursos · Pilaris" },
      { name: "description", content: "Trilhas de aprendizagem em Engenharia Civil, dos fundamentos às normas." },
    ],
  }),
  component: CursosPage,
});

function CursosPage() {
  const tracks = Route.useLoaderData();
  const totalLessons = tracks.reduce((total, track) => total + track.lesson_count, 0);
  const doneLessons = tracks.reduce((total, track) => total + track.completed_count, 0);

  const stats = [
    { value: String(tracks.length).padStart(2, "0"), label: "trilhas" },
    { value: String(totalLessons).padStart(2, "0"), label: "aulas" },
    { value: String(doneLessons).padStart(2, "0"), label: "concluídas" },
  ];

  return (
    <div className="space-y-5">
      <GlassCard radius="lg" className="p-6 sm:p-7">
        <p className="eyebrow">Trilhas de aprendizagem</p>
        <h1 className="display-title mt-3 text-[30px] text-ink sm:text-[34px]">Cursos</h1>
        <p className="mt-2 max-w-[52ch] text-[13.5px] leading-relaxed text-ink-soft">
          Cinco níveis, dos fundamentos à prática de obra. Cada trilha avança aula por aula e guarda o seu progresso.
        </p>
        <div className="mt-5 rounded-[18px] border border-ink/10 bg-ink/[0.04] py-3">
          <StatStrip stats={stats} />
        </div>
      </GlassCard>

      {tracks.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tracks.map((track) => (
            <TrackCard key={track.id} track={track} />
          ))}
        </div>
      ) : (
        <p className="py-10 text-center text-[13px] text-ink-muted">Nenhuma trilha publicada ainda.</p>
      )}

      <GlassCard
        radius="lg"
        className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
      >
        <div>
          <p className="eyebrow">Simulados cronometrados</p>
          <h2 className="mt-2 font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">
            Teste o que já estudou
          </h2>
          <p className="mt-1 max-w-[48ch] text-[12.5px] leading-relaxed text-ink-soft">
            Múltipla escolha com tempo controlado, correção imediata e comentário em cada questão.
          </p>
        </div>
        <Link
          to="/cursos/simulados"
          className={cn(glassButton({ variant: "glass", size: "md" }), "w-full shrink-0 sm:w-auto")}
        >
          Abrir simulados
          <ArrowRight className="h-4 w-4" strokeWidth={2} />
        </Link>
      </GlassCard>
    </div>
  );
}