import { createFileRoute } from "@tanstack/react-router";
import { Compass } from "lucide-react";
import ComingSoon from "@/components/layout/ComingSoon";

export const Route = createFileRoute("/_authed/carreira")({
  head: () => ({ meta: [{ title: "Carreira · Pilaris" }] }),
  component: CarreiraPage,
});

function CarreiraPage() {
  return (
    <ComingSoon
      phase="7"
      icon={Compass}
      title="Carreira em Engenharia Civil"
      description="Mercado, estágios, softwares da profissão, CREA e ART, e o roteiro de graduação a especialização."
    />
  );
}