import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import GlassCard from "@/components/glass/GlassCard";
import ReportButton from "@/components/laboratorio/ReportButton";
import SaveProjectCard from "@/components/laboratorio/estrutura/SaveProjectCard";
import { buildMemorial } from "@/lib/frame/memorial";
import { buildPerformance } from "@/lib/frame/performance";
import { buildProject } from "@/lib/frame/project";
import { markProjectReport } from "@/lib/project-fns";

/** Documentos do projeto aberto. `simulation` traz as cargas ajustadas na tela de cargas dinâmicas. */
export default function ProjectExports({ model, onName, simulation }) {
  const [saved, setSaved] = useState(null);
  const [reported, setReported] = useState(false);
  const markReport = useServerFn(markProjectReport);

  // O relatório já foi baixado: a marca no portfólio é só informativa.
  const onReportDone = () => {
    setReported(true);
    if (saved) markReport({ data: { id: saved } }).catch(() => {});
  };

  return (
    <>
      <GlassCard radius="lg" className="space-y-4 p-5">
        <h2 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Documentos do projeto</h2>
        <div className="flex flex-wrap gap-2">
          <ReportButton label="Relatório completo" variant="primary" build={() => buildProject(model, simulation)} onDone={onReportDone} />
          <ReportButton label="Memorial de cálculo" build={() => buildMemorial(model)} />
          <ReportButton label="Desempenho estrutural" build={() => buildPerformance(model, simulation)} />
        </div>
        <p className="text-[12px] leading-relaxed text-ink-muted">
          O relatório completo reúne os outros dois: o desenho e as contas de cada viga e pilar, com tensões e deformações, e as simulações de máquina, impacto, veículo, rajada e sismo
          {simulation ? " com os valores ajustados nesta tela." : " com valores padrão; ajuste-os em Cargas dinâmicas."}
        </p>
      </GlassCard>

      <SaveProjectCard model={model} onName={onName} saved={saved} onSaved={setSaved} reported={reported} />
    </>
  );
}