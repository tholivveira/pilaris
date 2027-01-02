import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { PenTool } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";
import Segmented from "@/components/laboratorio/Segmented";
import ProjectCard from "@/components/perfil/ProjectCard";

const TABS = [
  { id: "concluido", label: "Concluídas" },
  { id: "em_andamento", label: "Em andamento" },
];

const EMPTY = {
  concluido: "Nenhum projeto concluído ainda. Salve um projeto no Editor de estruturas e conclua a obra para ela aparecer aqui.",
  em_andamento: "Nenhuma obra em andamento. Salve um projeto no Editor de estruturas para acompanhar o avanço.",
};

/** Portfólio profissional e as construções em andamento. */
export default function PortfolioPanel({ projects }) {
  const done = projects.filter((project) => project.status === "concluido");
  const running = projects.filter((project) => project.status !== "concluido");
  // Abre na aba que tem conteúdo: obras em andamento quando ainda não há nada concluído.
  const [tab, setTab] = useState(() => (done.length || !running.length ? "concluido" : "em_andamento"));
  const list = tab === "concluido" ? done : running;

  return (
    <GlassCard radius="lg" className="p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Portfólio</p>
          <h2 className="mt-1.5 font-heading text-[20px] font-extrabold tracking-[-0.02em] text-ink">Minhas construções</h2>
          <p className="mt-1.5 max-w-[54ch] text-[13px] leading-relaxed text-ink-muted">
            Os projetos que você desenhou no Editor de estruturas, com o relatório em PDF de cada um.
          </p>
        </div>
        <Link
          to="/laboratorio/portico"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-ink/15 px-4 text-[12.5px] font-semibold text-ink transition-colors hover:border-ink/40"
        >
          <PenTool className="h-3.5 w-3.5" strokeWidth={2} />
          Novo projeto
        </Link>
      </div>

      <Segmented
        options={TABS.map((item) => ({
          ...item,
          label: `${item.label} (${item.id === "concluido" ? done.length : running.length})`,
        }))}
        value={tab}
        onChange={setTab}
        className="mt-5"
      />

      {list.length ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <p className="mt-5 rounded-[18px] border border-dashed border-ink/15 px-6 py-10 text-center text-[13px] leading-relaxed text-ink-muted">
          {EMPTY[tab]}
        </p>
      )}
    </GlassCard>
  );
}