import { createFileRoute } from "@tanstack/react-router";
import Shelf from "@/components/biblioteca/Shelf";
import ProjectExports from "@/components/laboratorio/estrutura/ProjectExports";
import ReadingMarker from "@/components/biblioteca/ReadingMarker";
import IdentityCard from "@/components/perfil/IdentityCard";
import { PRESETS } from "@/lib/frame/model";

const styles = ["noir", "graphite", "steel", "paper", "sand"];
const make = (titles) => titles.map((title, k) => ({ id: title, title, author: "Autor", pages: 200 + k * 130, cover_style: styles[k % 5], summary: "Resumo" }));

export const Route = createFileRoute("/tmpshelf")({
  ssr: false,
  component: () => (
    <div className="mx-auto max-w-[937px] space-y-5 p-4">
      <div className="bookcase">
        <Shelf name="Estruturas" reading={{ "Análise das Estruturas": 128 }} books={make(["Resistência dos Materiais", "Análise das Estruturas", "Mecânica dos Sólidos", "Mecânica Vetorial para Engenheiros: Estática", "Curso de Análise Estrutural", "Análise de Estruturas: Conceitos e Métodos Básicos", "Estruturas de Aço: Dimensionamento Prático", "Estruturas de Madeira"])} />
        <Shelf name="Normas Técnicas" reading={{}} books={make(["NBR 6118: Projeto de Estruturas de Concreto", "NBR 8800: Estruturas de Aço e Mistas"])} />
      </div>
      <ReadingMarker bookId="x" pages={640} saved={128} />
      <IdentityCard user={{ full_name: "Ana Souza", email: "ana@exemplo.com" }} />
      <ProjectExports model={PRESETS[0].create()} onName={() => {}} />
    </div>
  ),
});