import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, FileDown, Loader2, MapPin, RotateCcw, Trash2, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import GlassButton from "@/components/glass/GlassButton";
import ProgressBar from "@/components/glass/ProgressBar";
import ProjectThumb, { parseModel } from "@/components/perfil/ProjectThumb";
import { buildProject } from "@/lib/frame/project";
import { deleteProject, markProjectReport, setProjectProgress, setProjectStatus } from "@/lib/project-fns";
import { downloadReport } from "@/lib/report";
import { cn } from "@/lib/utils";

const KINDS = { residencial: "Residencial", comercial: "Comercial", industrial: "Industrial" };

const date = (value) => {
  const parsed = value ? new Date(value) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
};

/** Um projeto do portfólio: o desenho da estrutura, os dados da obra e as ações. */
export default function ProjectCard({ project }) {
  const router = useRouter();
  const setStatus = useServerFn(setProjectStatus);
  const setProgress = useServerFn(setProjectProgress);
  const markReport = useServerFn(markProjectReport);
  const remove = useServerFn(deleteProject);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const done = project.status === "concluido";
  const progress = Math.max(0, Math.min(100, Number(project.progress) || 0));

  const run = async (task, message) => {
    setBusy(true);
    try {
      await task();
      toast.success(message);
      await router.invalidate();
    } catch (error) {
      toast.error(error?.message || "Não foi possível salvar agora.");
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  const report = async () => {
    const model = parseModel(project.model);
    if (!model) {
      toast.error("Este projeto não tem uma estrutura guardada.");
      return;
    }
    setBusy(true);
    try {
      await downloadReport(await buildProject(model));
      await markReport({ data: { id: project.id } });
      await router.invalidate();
    } catch (error) {
      toast.error(error?.message || "Não foi possível gerar o relatório.");
    } finally {
      setBusy(false);
    }
  };

  const advance = () => {
    const next = Math.min(100, progress + 10);
    return run(
      () => setProgress({ data: { id: project.id, progress: next } }),
      next >= 100 ? "Obra concluída e enviada ao portfólio." : `Obra em ${next}%.`,
    );
  };

  return (
    <article className="glass group overflow-hidden rounded-[24px] transition-transform duration-500 ease-out hover:-translate-y-1">
      <div className="relative aspect-[16/9] overflow-hidden border-b border-ink/10">
        <ProjectThumb model={project.model} />
        <span className="absolute left-3 top-3 rounded-full bg-surface-solid/90 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-soft">
          {KINDS[project.kind] ?? "Projeto"}
        </span>
        <span
          className={cn(
            "absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em]",
            done ? "bg-brand text-brand-ink" : "border border-ink/25 bg-surface-solid/90 text-ink-soft",
          )}
        >
          {done ? "Concluída" : "Em andamento"}
        </span>
      </div>

      <div className="space-y-2.5 p-4">
        <h3 className="font-heading text-[16px] font-extrabold leading-snug tracking-[-0.02em] text-ink">{project.title}</h3>
        <p className="flex items-center gap-1.5 text-[12.5px] text-ink-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span className="truncate">{project.location?.trim() || "Local não informado"}</span>
        </p>

        {done ? (
          <p className="text-[12px] text-ink-muted">
            {project.report_generated_at ? `Relatório gerado em ${date(project.report_generated_at)}` : "Sem relatório gerado"}
          </p>
        ) : (
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <p className="truncate text-[12px] text-ink-muted">{project.stage?.trim() || "Obra em execução"}</p>
              <p className="num shrink-0 text-[12px] font-semibold text-ink">{progress}%</p>
            </div>
            <ProgressBar value={progress} tone={progress >= 100 ? "brand" : "accent"} className="mt-1.5" />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {done ? (
            <GlassButton
              variant="glass"
              size="sm"
              disabled={busy}
              onClick={() => run(() => setStatus({ data: { id: project.id, status: "em_andamento" } }), "Obra reaberta.")}
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
              Reabrir
            </GlassButton>
          ) : (
            <>
              <GlassButton variant="primary" size="sm" disabled={busy} onClick={advance}>
                <TrendingUp className="h-3.5 w-3.5" strokeWidth={2} />
                Avançar 10%
              </GlassButton>
              <GlassButton
                variant="glass"
                size="sm"
                disabled={busy}
                onClick={() => run(() => setStatus({ data: { id: project.id, status: "concluido" } }), "Obra concluída.")}
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                Concluir
              </GlassButton>
            </>
          )}

          <GlassButton variant="glass" size="sm" disabled={busy} onClick={report}>
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2} /> : <FileDown className="h-3.5 w-3.5" strokeWidth={2} />}
            PDF
          </GlassButton>

          {confirming ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => run(() => remove({ data: { id: project.id } }), "Projeto excluído.")}
              className="inline-flex min-h-[36px] items-center rounded-full bg-destructive px-3 text-[12px] font-semibold text-destructive-foreground"
            >
              Confirmar exclusão
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              aria-label={`Excluir o projeto ${project.title}`}
              className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-muted transition-colors hover:text-ink"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.9} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}