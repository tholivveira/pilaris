import { createFileRoute } from "@tanstack/react-router";
import { FlaskConical } from "lucide-react";
import ComingSoon from "@/components/layout/ComingSoon";

export const Route = createFileRoute("/_authed/laboratorio")({
  head: () => ({ meta: [{ title: "Laboratório · Pilaris" }] }),
  component: LaboratorioPage,
});

function LaboratorioPage() {
  return (
    <ComingSoon
      phase="3 a 6"
      icon={FlaskConical}
      title="Laboratório de engenharia"
      description="Calculadoras, fórmulas, conversores, simulações, elementos 3D e o editor de estruturas com planta, modelo e cálculo."
    />
  );
}