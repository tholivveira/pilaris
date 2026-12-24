import { createFileRoute } from "@tanstack/react-router";
import FormulaTool from "@/components/laboratorio/FormulaTool";

export const Route = createFileRoute("/_authed/laboratorio/arrimo")({
  head: () => ({ meta: [{ title: "Muro de arrimo · Pilaris" }] }),
  component: () => <FormulaTool id="arrimo" />,
});