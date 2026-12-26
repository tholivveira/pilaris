/** Registros de estudo como pontos de atividade. Sem fuso no horário: a data já é a do aluno. */
export const sessionActivity = (rows) =>
  rows
    .filter((row) => row.seconds >= 60 || row.calcs > 0)
    .map((row) => ({
      at: `${row.date}T12:00:00`,
      minutes: (row.seconds || 0) / 60,
      calcs: row.calcs || 0,
      reading: row.kind === "aula",
      track_id: null,
    }));