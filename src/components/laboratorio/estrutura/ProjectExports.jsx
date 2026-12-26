import GlassCard from "@/components/glass/GlassCard";
import ReportButton from "@/components/laboratorio/ReportButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildMemorial } from "@/lib/frame/memorial";
import { buildPerformance } from "@/lib/frame/performance";
import { buildProject } from "@/lib/frame/project";

/** Documentos do projeto aberto. `simulation` traz as cargas ajustadas na tela de cargas dinâmicas. */
export default function ProjectExports({ model, onName, simulation }) {
  return (
    <GlassCard radius="lg" className="space-y-4 p-5">
      <h2 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Documentos do projeto</h2>
      <div className="max-w-[420px]">
        <Label htmlFor="project-name" className="text-[12.5px] font-semibold text-ink-soft">Nome do projeto</Label>
        <Input
          id="project-name"
          value={model.name ?? ""}
          maxLength={80}
          placeholder="Ex.: Residência térrea, eixo A"
          onChange={(event) => onName(event.target.value)}
          className="mt-1.5 h-11 rounded-[14px] border-ink/15 bg-ink/[0.04] text-ink"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <ReportButton label="Relatório completo" variant="primary" build={() => buildProject(model, simulation)} />
        <ReportButton label="Memorial de cálculo" build={() => buildMemorial(model)} />
        <ReportButton label="Desempenho estrutural" build={() => buildPerformance(model, simulation)} />
      </div>
      <p className="text-[12px] leading-relaxed text-ink-muted">
        O relatório completo reúne os outros dois: o desenho e as contas de cada viga e pilar, com tensões e deformações, e as simulações de máquina, impacto, veículo, rajada e sismo
        {simulation ? " com os valores ajustados nesta tela." : " com valores padrão; ajuste-os em Cargas dinâmicas."}
      </p>
    </GlassCard>
  );
}