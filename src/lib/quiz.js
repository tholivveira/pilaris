// Regras dos simulados, usadas no servidor e nas telas.

/** Simulado que sorteia questões de todos os temas. */
export const GENERAL = {
  id: "geral",
  title: "Simulado geral",
  description: "Questões sorteadas de todos os temas, para testar tudo de uma vez.",
};

export const TARGETS = [5, 6, 7, 8, 9, 10];
export const MINUTES_PER_QUESTION = 2;
const COUNTS = [5, 10, 15, 20, 30, 40, 60];

/** Quantidades que o banco de questões permite, com "todas" quando ele é pequeno. */
export function countOptions(available) {
  const options = COUNTS.filter((count) => count <= available).map((count) => ({ id: count, label: String(count) }));
  if (available && available < 60 && !COUNTS.includes(available)) options.push({ id: available, label: `Todas (${available})` });
  return options;
}

export const quizTitle = (quiz, id) => quiz?.title ?? (id === GENERAL.id ? GENERAL.title : "Simulado");

/** Aproveitamento de 0 a 100 como nota de 0 a 10. */
export const grade = (score) => (score / 10).toLocaleString("pt-BR", { maximumFractionDigits: 1 });

export const averageOf = (attempts) =>
  attempts.length ? attempts.reduce((total, item) => total + item.score, 0) / attempts.length : null;