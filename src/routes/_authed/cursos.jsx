import { createFileRoute } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";
import ComingSoon from "@/components/layout/ComingSoon";

export const Route = createFileRoute("/_authed/cursos")({
  head: () => ({ meta: [{ title: "Cursos · Pilaris" }] }),
  component: CursosPage,
});

function CursosPage() {
  return (
    <ComingSoon
      phase="2"
      icon={GraduationCap}
      title="Trilhas, prática e simulados"
      description="Cinco níveis, de Fundamentos a Prática, com aulas, exercícios corrigidos passo a passo e simulados cronometrados."
    />
  );
}