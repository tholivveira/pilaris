import { createFileRoute } from "@tanstack/react-router";
import { Library } from "lucide-react";
import ComingSoon from "@/components/layout/ComingSoon";

export const Route = createFileRoute("/_authed/biblioteca")({
  head: () => ({ meta: [{ title: "Biblioteca · Pilaris" }] }),
  component: BibliotecaPage,
});

function BibliotecaPage() {
  return (
    <ComingSoon
      phase="6"
      icon={Library}
      title="Sua estante de engenharia"
      description="Livros em prateleiras, leitor de PDF e EPUB, marcadores, destaques e referências de normas."
    />
  );
}