import { useState } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import { glassButton } from "@/components/glass/GlassButton";
import { cn } from "@/lib/utils";
import { setLessonStatus } from "@/lib/server-fns";

export default function LessonActions({ lesson, prev, next, status }) {
  const navigate = useNavigate();
  const router = useRouter();
  const client = useQueryClient();
  const persist = useServerFn(setLessonStatus);
  const [pending, setPending] = useState(false);
  const done = status === "concluida";

  async function save(doneValue) {
    setPending(true);
    try {
      await persist({ data: { lessonId: lesson.id, trackId: lesson.track_id, done: doneValue } });
      client.invalidateQueries({ queryKey: ["today"] });
      await router.invalidate();
    } finally {
      setPending(false);
    }
  }

  async function completeAndAdvance() {
    await save(true);
    if (next) {
      navigate({
        to: "/cursos/$trackId/$lessonId",
        params: { trackId: lesson.track_id, lessonId: next.id },
        search: true,
      });
    }
  }

  return (
    <GlassCard radius="lg" className="p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {prev ? (
            <Link
              to="/cursos/$trackId/$lessonId"
              params={{ trackId: lesson.track_id, lessonId: prev.id }}
              search={true}
              className={cn(glassButton({ variant: "glass", size: "sm" }), "flex-1 sm:flex-none")}
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} />
              Anterior
            </Link>
          ) : null}
          {next ? (
            <Link
              to="/cursos/$trackId/$lessonId"
              params={{ trackId: lesson.track_id, lessonId: next.id }}
              search={true}
              className={cn(glassButton({ variant: "glass", size: "sm" }), "flex-1 sm:flex-none")}
            >
              Próxima
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {done ? (
            <>
              <GlassButton variant="quiet" size="sm" onClick={() => save(false)} disabled={pending}>
                Desmarcar
              </GlassButton>
              <span className="inline-flex min-h-[44px] items-center gap-1.5 px-1 text-[12.5px] font-semibold text-ink">
                <Check className="h-4 w-4" strokeWidth={2.6} />
                Aula concluída
              </span>
            </>
          ) : (
            <GlassButton className="w-full sm:w-auto" onClick={completeAndAdvance} disabled={pending}>
              {pending ? "Salvando…" : next ? "Concluir e avançar" : "Concluir aula"}
              <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
            </GlassButton>
          )}
        </div>
      </div>
    </GlassCard>
  );
}