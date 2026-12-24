import { createFileRoute } from "@tanstack/react-router";
import FormulaTool from "@/components/laboratorio/FormulaTool";

export const Route = createFileRoute("/_authed/laboratorio/tubulacao")({
  head: () => ({ meta: [{ title: "Perda de carga · Pilaris" }] }),
  component: () => <FormulaTool id="tubulacao" />,
});