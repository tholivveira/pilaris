import { downloadReport } from "@/lib/report";

const FOOTER = "Documento gerado no Pilaris a partir dos seus simulados.";

export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(seconds || 0));
  return `${Math.floor(total / 60)}min ${String(total % 60).padStart(2, "0")}s`;
}

const formatDate = (value) =>
  value ? new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "—";

const slug = (text) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Ponto e vírgula e BOM: o Excel em português abre com colunas e acentos corretos.
function downloadCsv(rows, filename) {
  const cell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const content = `\uFEFF${rows.map((row) => row.map(cell).join(";")).join("\r\n")}`;
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function answerRows(result, questions) {
  const byId = new Map(questions.map((question) => [question.id, question]));
  const describe = (id, letter) =>
    letter ? `${letter}) ${byId.get(id)?.[`option_${letter.toLowerCase()}`] ?? ""}` : "Sem resposta";
  return result.results.map((item, index) => ({
    number: index + 1,
    statement: item.statement,
    chosen: describe(item.id, item.chosen),
    correct: describe(item.id, item.correct),
    status: item.ok ? "Acerto" : item.chosen ? "Erro" : "Em branco",
    explanation: item.explanation,
  }));
}

/* Resultado de um simulado, questão por questão */

export function exportResultPdf({ quiz, result, questions }) {
  return downloadReport({
    title: "Resultado do simulado",
    subtitle: quiz.title,
    meta: "Simulados",
    footer: FOOTER,
    filename: `pilaris-simulado-${slug(quiz.title)}`,
    blocks: [
      {
        heading: "Resumo",
        kpis: [
          { label: "Aproveitamento", value: String(result.score), unit: "%" },
          { label: "Acertos", value: String(result.correct_count), unit: `de ${result.total}` },
          { label: "Tempo", value: formatDuration(result.duration_sec) },
        ],
      },
      ...answerRows(result, questions).map((row) => ({
        heading: `Questão ${row.number} · ${row.status}`,
        text: [
          row.statement,
          `Sua resposta: ${row.chosen}`,
          `Resposta correta: ${row.correct}`,
          row.explanation ? `Comentário: ${row.explanation}` : null,
        ]
          .filter(Boolean)
          .join("\n"),
      })),
    ],
  });
}

export function exportResultCsv({ quiz, result, questions }) {
  downloadCsv(
    [
      ["Questão", "Enunciado", "Sua resposta", "Resposta correta", "Resultado", "Comentário"],
      ...answerRows(result, questions).map((row) => [
        row.number, row.statement, row.chosen, row.correct, row.status, row.explanation,
      ]),
    ],
    `pilaris-simulado-${slug(quiz.title)}`,
  );
}

/* Histórico com todas as tentativas */

export function exportHistoryPdf(attempts) {
  const average = Math.round(attempts.reduce((total, item) => total + item.score, 0) / attempts.length);
  return downloadReport({
    title: "Histórico de simulados",
    subtitle: "Todas as tentativas finalizadas, da mais recente para a mais antiga",
    meta: "Simulados",
    footer: FOOTER,
    filename: "pilaris-historico-simulados",
    blocks: [
      {
        heading: "Resumo",
        kpis: [
          { label: "Tentativas", value: String(attempts.length) },
          { label: "Média", value: String(average), unit: "%" },
          { label: "Melhor nota", value: String(Math.max(...attempts.map((item) => item.score))), unit: "%" },
        ],
      },
      {
        heading: "Tentativas",
        table: {
          head: ["Simulado", "Data", "Tempo", "Acertos", "Nota"],
          widths: [3, 1.5, 1.1, 1, 0.8],
          rows: attempts.map((item) => [
            item.quiz_title,
            formatDate(item.finished_at),
            formatDuration(item.duration_sec),
            `${item.correct_count} de ${item.total}`,
            `${item.score}%`,
          ]),
        },
      },
    ],
  });
}

export function exportHistoryCsv(attempts) {
  downloadCsv(
    [
      ["Simulado", "Trilha", "Data", "Nota (%)", "Acertos", "Questões", "Tempo"],
      ...attempts.map((item) => [
        item.quiz_title, item.track_title, formatDate(item.finished_at), item.score,
        item.correct_count, item.total, formatDuration(item.duration_sec),
      ]),
    ],
    "pilaris-historico-simulados",
  );
}