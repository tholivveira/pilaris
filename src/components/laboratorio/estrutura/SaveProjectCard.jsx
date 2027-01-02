import { useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import Segmented from "@/components/laboratorio/Segmented";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveProject } from "@/lib/project-fns";

const KINDS = [
  { id: "residencial", label: "Residencial" },
  { id: "comercial", label: "Comercial" },
  { id: "industrial", label: "Industrial" },
];

const FIELD = "mt-1.5 h-11 rounded-[14px] border-ink/15 bg-ink/[0.04] text-ink";

/** Salva a estrutura aberta no portfólio do perfil, com os dados da obra. */
export default function SaveProjectCard({ model, onName, saved, onSaved, reported }) {
  const router = useRouter();
  const save = useServerFn(saveProject);
  const [location, setLocation] = useState("");
  const [kind, setKind] = useState("residencial");
  const [stage, setStage] = useState("");
  const [progress, setProgress] = useState("10");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!model.name?.trim()) {
      toast.error("Dê um nome ao projeto antes de salvar.");
      return;
    }
    setBusy(true);
    try {
      const project = await save({
        data: {
          id: saved ?? undefined,
          title: model.name.trim(),
          location,
          kind,
          stage,
          progress: Math.max(0, Math.min(100, Math.round(Number(progress) || 0))),
          model: JSON.stringify(model),
          report_generated: Boolean(reported),
        },
      });
      onSaved(project.id);
      toast.success(saved ? "Projeto atualizado no portfólio." : "Projeto salvo no portfólio.");
      // O perfil já mostra o projeto na próxima visita.
      await router.invalidate();
    } catch (error) {
      toast.error(error?.message || "Não foi possível salvar o projeto.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <GlassCard radius="lg" className="space-y-4 p-5">
      <div>
        <h2 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Portfólio</h2>
        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
          Guarde esta estrutura no seu perfil como uma obra, com local e tipo de projeto.
        </p>
      </div>

      <form onSubmit={submit} className="space-y-3">
        <div>
          <Label htmlFor="project-name" className="text-[12.5px] font-semibold text-ink-soft">
            Nome do projeto
          </Label>
          <Input
            id="project-name"
            value={model.name ?? ""}
            maxLength={80}
            placeholder="Ex.: Residência térrea, eixo A"
            onChange={(event) => onName(event.target.value)}
            className={FIELD}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="project-location" className="text-[12.5px] font-semibold text-ink-soft">
              Local da obra
            </Label>
            <Input
              id="project-location"
              value={location}
              maxLength={80}
              placeholder="Cidade ou bairro"
              onChange={(event) => setLocation(event.target.value)}
              className={FIELD}
            />
          </div>
          <div>
            <Label htmlFor="project-stage" className="text-[12.5px] font-semibold text-ink-soft">
              Fase da obra
            </Label>
            <Input
              id="project-stage"
              value={stage}
              maxLength={60}
              placeholder="Ex.: Fundação"
              onChange={(event) => setStage(event.target.value)}
              className={FIELD}
            />
          </div>
        </div>

        <div>
          <p className="text-[12.5px] font-semibold text-ink-soft">Tipo de projeto</p>
          <Segmented options={KINDS} value={kind} onChange={setKind} className="mt-1.5" />
        </div>

        <div className="max-w-[180px]">
          <Label htmlFor="project-progress" className="text-[12.5px] font-semibold text-ink-soft">
            Avanço da obra (%)
          </Label>
          <Input
            id="project-progress"
            type="number"
            min={0}
            max={100}
            step={5}
            value={progress}
            onChange={(event) => setProgress(event.target.value)}
            className={FIELD}
          />
        </div>

        {reported && !saved ? (
          <p className="rounded-[14px] border border-ink/10 bg-ink/[0.04] px-3 py-2 text-[12px] leading-relaxed text-ink-soft">
            Relatório gerado. Salve no portfólio para guardar esta obra no seu perfil.
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <GlassButton type="submit" variant="primary" size="sm" disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.9} /> : <Save className="h-4 w-4" strokeWidth={1.9} />}
            {saved ? "Atualizar no portfólio" : "Salvar no portfólio"}
          </GlassButton>
          {saved ? (
            <Link
              to="/perfil"
              className="inline-flex min-h-[36px] items-center gap-1 text-[12.5px] font-semibold text-brand transition-opacity hover:opacity-75"
            >
              Ver no perfil
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </Link>
          ) : null}
        </div>
      </form>
    </GlassCard>
  );
}