import { createFileRoute } from "@tanstack/react-router";
import FormulaTool from "@/components/laboratorio/FormulaTool";

export const Route = createFileRoute("/_authed/laboratorio/sapata")({
  head: () => ({ meta: [{ title: "Sapata isolada · Pilaris" }] }),
  component: () => <FormulaTool id="sapata" />,
});