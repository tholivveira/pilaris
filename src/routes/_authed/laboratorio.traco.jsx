import { createFileRoute } from "@tanstack/react-router";
import FormulaTool from "@/components/laboratorio/FormulaTool";

export const Route = createFileRoute("/_authed/laboratorio/traco")({
  head: () => ({ meta: [{ title: "Traço de concreto · Pilaris" }] }),
  component: () => <FormulaTool id="traco" />,
});