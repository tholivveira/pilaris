import { createFileRoute } from "@tanstack/react-router";
import FormulaTool from "@/components/laboratorio/FormulaTool";

export const Route = createFileRoute("/_authed/laboratorio/flexao")({
  head: () => ({ meta: [{ title: "Armadura de flexão · Pilaris" }] }),
  component: () => <FormulaTool id="flexao" />,
});