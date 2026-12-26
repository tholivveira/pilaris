// Resumo geral do progresso do aluno, em blocos para o PDF.
import { buildEvolution } from "./evolution.js";
import { formatMinutes, goalDays, labStats, streakDays } from "./study-metrics.js";

const date = (value) => new Date(value).toLocaleDateString("pt-BR");
const decimal = (value) => value.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
const grade = (score) => decimal(score / 10);

function goalBlocks(days, goals) {
  const reached = days.filter((day) => day.burned >= 1);
  const targets = [
    `${goals.minutes} min de estudo`,
    goals.lessons && `${goals.lessons} ${goals.lessons === 1 ? "aula" : "aulas"}`,
    goals.calcs && `${goals.calcs} ${goals.calcs === 1 ? "cálculo" : "cálculos"} no Laboratório`,
  ].filter(Boolean);
  const cell = (day, id) => day.items.find((item) => item.id === id)?.value ?? "-";

  return [
    {
      heading: "Metas diárias",
      text: `Meta cumprida em ${reached.length} de ${days.length} dias com estudo. Meta atual: ${targets.join(", ")}. Os dias anteriores são medidos por esta mesma meta.`,
    },
    days.length && {
      heading: "Últimos dias de estudo",
      table: {
        head: ["Dia", "Tempo (min)", "Aulas", "Cálculos", "Meta (%)", "Situação"],
        align: ["left", "right", "right", "right", "right", "left"],
        rows: days.slice(0, 14).map((day) => [
          date(`${day.key}T12:00:00`), cell(day, "minutes"), cell(day, "lessons"), cell(day, "calcs"),
          Math.floor(day.burned * 100), day.burned >= 1 ? "Cumprida" : "Parcial",
        ]),
      },
    },
  ].filter(Boolean);
}

function courseBlocks(tracks, activity) {
  const finished = tracks.filter((track) => track.total && track.completed === track.total);
  const running = tracks.filter((track) => track.completed && track.completed < track.total);
  const finishedAt = (id) =>
    activity.filter((item) => item.lesson && item.track_id === id).map((item) => item.at).sort().pop();

  return [
    {
      heading: "Cursos finalizados",
      ...(finished.length
        ? {
            table: {
              head: ["Trilha", "Aulas", "Tempo", "Concluída em"],
              widths: [3.2, 0.8, 1.1, 1.2],
              rows: finished.map((track) => {
                const at = finishedAt(track.id);
                return [track.title, track.total, formatMinutes(track.minutes), at ? date(at) : "-"];
              }),
            },
          }
        : { text: "Nenhuma trilha finalizada ainda." }),
    },
    running.length && {
      heading: "Cursos em andamento",
      table: {
        head: ["Trilha", "Aulas", "Tempo", "Progresso"],
        widths: [3.2, 1, 1.1, 1],
        rows: running.map((track) => [
          track.title, `${track.completed} de ${track.total}`, formatMinutes(track.minutes), `${track.progress}%`,
        ]),
      },
    },
  ].filter(Boolean);
}

function evolutionBlock(stats) {
  const { rows, active } = buildEvolution(stats, 6, "percent");
  if (!active.length) return [];
  return [
    {
      heading: "Evolução mês a mês",
      table: {
        head: ["Trilha", ...rows.map((row) => row.label), "Período"],
        widths: [3, ...rows.map(() => 0.8), 0.9],
        rows: active.slice(0, 12).map((track) => [
          track.title, ...track.monthly.map((value) => (value ? `${value}%` : "-")), `${track.gain}%`,
        ]),
      },
      text: `Parte de cada trilha concluída por mês. A que mais avançou foi ${active[0].title}.`,
    },
  ];
}

export function buildProgressReport({ stats, goals, name }) {
  const { totals, tracks, activity, attempts } = stats;
  const days = goalDays(activity, goals);
  const lab = labStats(activity);
  const finished = tracks.filter((track) => track.total && track.completed === track.total).length;
  const streak = streakDays(activity);

  return {
    title: "Resumo do progresso",
    subtitle: name ?? "",
    meta: "Progresso do estudante",
    footer: "Documento gerado no Pilaris a partir do seu histórico de estudos.",
    filename: "pilaris-progresso",
    blocks: [
      {
        heading: "Resumo",
        kpis: [
          { label: "Tempo de estudo", value: formatMinutes(totals.minutes) },
          { label: "Cursos finalizados", value: String(finished), unit: `de ${tracks.length}` },
          { label: "Aulas concluídas", value: String(totals.lessons_done), unit: `de ${totals.lessons_total}` },
          { label: "Metas diárias cumpridas", value: String(days.filter((day) => day.burned >= 1).length), unit: `de ${days.length} dias` },
          { label: "Média nos simulados", value: totals.avg_score === null ? "-" : grade(totals.avg_score), unit: totals.avg_score === null ? "" : "de 10" },
          { label: "Sequência atual", value: String(streak), unit: streak === 1 ? "dia" : "dias" },
        ],
      },
      ...goalBlocks(days, goals),
      ...courseBlocks(tracks, activity),
      ...evolutionBlock(stats),
      lab
        ? {
            heading: "Desempenho médio no Laboratório",
            kpis: [
              { label: "Cálculos por dia de uso", value: decimal(lab.calcsPerDay) },
              { label: "Tempo por dia de uso", value: formatMinutes(lab.minutesPerDay) },
              { label: "Total", value: String(lab.calcs), unit: `${lab.calcs === 1 ? "cálculo" : "cálculos"} em ${lab.days} ${lab.days === 1 ? "dia" : "dias"}` },
            ],
          }
        : { heading: "Desempenho médio no Laboratório", text: "Nenhum uso do Laboratório registrado ainda." },
      {
        heading: "Simulados, da maior para a menor nota",
        ...(attempts.length
          ? {
              table: {
                head: ["Simulado", "Data", "Acertos", "Nota"],
                widths: [3.4, 1, 1, 0.8],
                rows: attempts.map((item) => [
                  item.quiz_title, date(item.finished_at), `${item.correct_count} de ${item.total}`, grade(item.score),
                ]),
              },
            }
          : { text: "Nenhum simulado finalizado." }),
      },
    ],
  };
}