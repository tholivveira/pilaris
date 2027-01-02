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

function QuietAction({ icon: Icon, label, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-semibold text-ink-soft transition-colors hover:bg-ink/[0.06] hover:text-ink disabled:opacity-50"
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={2} />
      {label}
    </button>
  );
}

/** Um projeto do portfólio: o desenho da estrutura, os dados da obra e o relatório em PDF. */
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

  const generated = date(project.report_generated_at);

  return (
    <article className="glass group flex flex-col overflow-hidden rounded-[26px] transition-transform duration-500 ease-out hover:-translate-y-1.5">
      <div className="relative aspect-[16/10] overflow-hidden border-b border-ink/10 bg-surface-solid">
        <div className="absolute inset-0 transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]">
          <ProjectThumb model={project.model} />
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-black/25" />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-black/70">
            {KINDS[project.kind] ?? "Projeto"}
          </span>
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.16em]",
              done ? "bg-white text-black" : "border border-white/45 bg-black/45 text-white backdrop-blur-sm",
            )}
          >
            {done ? "Concluída" : "Em andamento"}
          </span>
        </div>

        <p className="absolute bottom-3 left-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11.5px] font-medium text-white backdrop-blur-sm">
          <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span className="truncate">{project.location?.trim() || "Local não informado"}</span>
        </p>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-[18px]">
        <h3 className="line-clamp-2 font-heading text-[16.5px] font-extrabold leading-snug tracking-[-0.02em] text-ink">
          {project.title}
        </h3>

        <div className="mt-2.5 min-h-[38px]">
          {done ? (
            <p className="text-[12px] leading-relaxed text-ink-muted">
              {generated ? `Relatório gerado em ${generated}` : "Relatório ainda não gerado"}
            </p>
          ) : (
            <>
              <div className="flex items-baseline justify-between gap-2">
                <p className="truncate text-[12px] text-ink-muted">{project.stage?.trim() || "Obra em execução"}</p>
                <p className="num shrink-0 text-[12px] font-semibold text-ink">{progress}%</p>
              </div>
              <ProgressBar value={progress} tone="accent" className="mt-2" />
            </>
          )}
        </div>

        <div className="mt-auto pt-3.5">
          <GlassButton variant="primary" size="md" className="w-full" disabled={busy} onClick={report}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} /> : <FileDown className="h-4 w-4" strokeWidth={2} />}
            Baixar relatório
          </GlassButton>

          <div className="mt-1.5 flex flex-wrap items-center gap-0.5">
            {done ? (
              <QuietAction
                icon={RotateCcw}
                label="Reabrir"
                disabled={busy}
                onClick={() => run(() => setStatus({ data: { id: project.id, status: "em_andamento" } }), "Obra reaberta.")}
              />
            ) : (
              <>
                <QuietAction icon={TrendingUp} label="Avançar" disabled={busy} onClick={advance} />
                <QuietAction
                  icon={Check}
                  label="Concluir"
                  disabled={busy}
                  onClick={() => run(() => setStatus({ data: { id: project.id, status: "concluido" } }), "Obra concluída.")}
                />
              </>
            )}

            {confirming ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => run(() => remove({ data: { id: project.id } }), "Projeto excluído.")}
                className="ml-auto inline-flex min-h-[36px] items-center rounded-full bg-destructive px-3 text-[11.5px] font-semibold text-destructive-foreground"
              >
                Confirmar
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                aria-label={`Excluir o projeto ${project.title}`}
                className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-ink/[0.06] hover:text-ink"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.9} />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}