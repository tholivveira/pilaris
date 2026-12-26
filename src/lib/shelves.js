import { BookOpen, BrickWall, Building2, ClipboardList, Droplets, Layers, Map as MapIcon, Mountain, ScrollText, Sigma } from "lucide-react";

export const LEVELS = ["Fundamentos", "Intermediário", "Avançado", "Normas"];

const SHELVES = {
  Estruturas: { icon: Building2, hint: "Análise, aço e madeira" },
  Concreto: { icon: Layers, hint: "Do dimensionamento ao detalhamento" },
  "Materiais e Construção": { icon: BrickWall, hint: "Materiais, execução e patologia" },
  "Geotecnia e Fundações": { icon: Mountain, hint: "Solos, fundações e contenções" },
  "Hidráulica e Saneamento": { icon: Droplets, hint: "Água, esgoto e drenagem" },
  "Matemática e Física": { icon: Sigma, hint: "A base de todo cálculo" },
  "Topografia, Transportes e Gestão": { icon: MapIcon, hint: "Terreno, estradas e obra" },
  "Normas Técnicas": { icon: ScrollText, hint: "Regras de projeto e desempenho" },
  Materiais: { icon: BrickWall, hint: "Concreto, argamassa e tecnologia" },
  Topografia: { icon: MapIcon, hint: "Medição e representação do terreno" },
  "Gestão e Prática": { icon: ClipboardList, hint: "Planejamento, orçamento e obra" },
  "Normas e Referências": { icon: ScrollText, hint: "Regras de projeto e consulta" },
};

export const shelfInfo = (name) => SHELVES[name] ?? { icon: BookOpen, hint: "" };

/** Uma estante por categoria, dos livros mais simples aos mais avançados. */
export function groupByShelf(books) {
  const map = new Map();
  books.forEach((book) => map.set(book.shelf, [...(map.get(book.shelf) ?? []), book]));
  return [...map].map(([name, items]) => ({
    name,
    books: items.sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level)),
  }));
}