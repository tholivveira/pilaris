import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bookmark, Trash2 } from "lucide-react";
import { toast } from "sonner";
import GlassButton from "@/components/glass/GlassButton";
import GlassCard from "@/components/glass/GlassCard";
import ProgressBar from "@/components/glass/ProgressBar";
import ParamSlider from "@/components/laboratorio/ParamSlider";
import { setReading } from "@/lib/reading-fns";

/** Marca-página: guarda em que página o leitor parou. */
export default function ReadingMarker({ bookId, pages, saved }) {
  const router = useRouter();
  const save = useServerFn(setReading);
  const [page, setPage] = useState(saved ?? 1);

  const mark = useMutation({
    mutationFn: (next) => save({ data: { bookId, page: next } }),
    onSuccess: async (_, next) => {
      if (next === null) setPage(1);
      await router.invalidate();
      toast.success(next === null ? "Marcação apagada." : `Você parou na página ${next}.`);
    },
    onError: () => toast.error("Não foi possível salvar a marcação. Tente de novo."),
  });
  const percent = saved ? Math.round((saved / pages) * 100) : 0;

  return (
    <GlassCard radius="lg" className="space-y-4 p-5 sm:p-7">
      <div>
        <h2 className="font-heading text-[15px] font-extrabold tracking-[-0.01em] text-ink">Onde você parou</h2>
        <p className="mt-1 text-[13px] text-ink-soft">
          {saved ? `Página ${saved} de ${pages}, ${percent}% do livro.` : "Nenhuma página marcada ainda."}
        </p>
      </div>
      <ProgressBar value={percent} />
      <ParamSlider label="Página atual" unit={`de ${pages}`} min={1} max={pages} value={page} onChange={(next) => setPage(Math.round(next))} />
      <div className="flex flex-wrap gap-2">
        <GlassButton size="sm" disabled={mark.isPending || page === saved} onClick={() => mark.mutate(page)}>
          <Bookmark className="h-4 w-4" strokeWidth={2} />
          {mark.isPending ? "Salvando" : "Marcar página"}
        </GlassButton>
        {saved ? (
          <GlassButton variant="glass" size="sm" disabled={mark.isPending} onClick={() => mark.mutate(null)}>
            <Trash2 className="h-4 w-4" strokeWidth={1.9} />
            Apagar marcação
          </GlassButton>
        ) : null}
      </div>
    </GlassCard>
  );
}