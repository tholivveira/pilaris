// Conteúdo impresso nas páginas do livro 3D: um guia de estudo, não o texto da obra.
const HABITS = {
  Fundamentos: "Refaça as deduções à mão antes de decorar a fórmula.",
  Intermediário: "Resolva um exercício por tópico sem olhar a solução.",
  Avançado: "Compare o resultado manual com o de um programa de cálculo.",
  Normas: "Leia com a edição vigente ao lado e anote o número do item.",
};

export const readingDays = (pages, perDay) => Math.ceil(pages / perDay);

/** Cada abertura do livro mostra duas páginas. */
export const SPREADS = ["Folha de rosto", "Sobre e ficha", "Tópicos e roteiro", "Método e revisão", "Ritmo e notas"];

export function bookPages(book) {
  const topics = book.topics ?? [];
  const pages = book.pages || 0;
  const perTopic = topics.length ? Math.max(1, Math.round(readingDays(pages, 20) / topics.length)) : 0;
  const facts = [
    ["Autor", book.author],
    ["Estante", book.shelf],
    ["Nível", book.level],
    ["Ano", book.year],
    ["Páginas", pages || null],
    ["Tópicos", topics.length || null],
    ["Miolo", pages ? `cerca de ${Math.round(pages / 20)} mm` : null],
  ];

  return [
    { title: true, heading: book.title, paragraphs: [book.author, "Guia de estudo Pilaris. Estas páginas ajudam a planejar a leitura e não reproduzem o texto da obra."] },
    { heading: "Sobre o livro", paragraphs: [book.summary] },
    { heading: "Ficha técnica", rows: facts.filter(([, value]) => value).map(([label, value]) => [label, String(value)]) },
    { heading: "Tópicos-chave", bullets: true, paragraphs: topics },
    { heading: "Roteiro", paragraphs: ["Lendo 20 páginas por dia, em partes iguais:"], rows: topics.map((topic, i) => [`${i + 1}. ${topic}`, `${perTopic} d`]) },
    {
      heading: "Como estudar",
      bullets: true,
      paragraphs: [
        "Leia o sumário e marque o que você já domina.",
        HABITS[book.level] ?? HABITS.Intermediário,
        "Faça um resumo de meia página ao fim de cada tópico.",
        "Teste os números no Laboratório do Pilaris.",
        "Revise após 1, 7 e 30 dias.",
      ],
    },
    { heading: "Perguntas de revisão", bullets: true, paragraphs: topics.map((topic) => `${topic}: qual é a ideia central e onde ela aparece em uma obra?`) },
    { heading: "Ritmo de leitura", paragraphs: ["Dias para terminar:"], rows: [10, 20, 30, 50].map((rate) => [`${rate} páginas por dia`, `${readingDays(pages, rate)} dias`]) },
    { heading: "Suas anotações", ruled: true },
  ];
}