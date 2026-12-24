import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import { downloadReport } from "@/lib/report";
import { formatMinutes } from "@/lib/study-metrics";

const shortDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
};

export default function PerformanceReportButton({ stats, name }) {
  const [busy, setBusy] = useState(false);
  const { totals, tracks = [], attempts = [] } = stats;

  const generate = async () => {
    setBusy(true);
    try {
      const blocks = [
        {
          heading: "Resumo",
          kpis: [
            { label: "Tempo total de estudo", value: formatMinutes(totals.minutes) },
            { label: "Aulas concluídas", value: String(totals.lessons_done), unit: `de ${totals.lessons_total}` },
            { label: "Simulados finalizados", value: String(totals.attempts) },
            { label: "Média nos simulados", value: totals.avg_score === null ? "-" : String(totals.avg_score), unit: totals.avg_score === null ? "" : "%" },
          ],
        },
        {
          heading: "Simulados, da maior para a menor nota",
          ...(attempts.length
            ? {
                table: {
                  head: ["Simulado", "Data", "Acertos", "Nota"],
                  widths: [3.4, 1, 1, 0.8],
                  rows: attempts.map((attempt) => [
                    attempt.quiz_title,
                    shortDate(attempt.finished_at),
                    `${attempt.correct_count} de ${attempt.total}`,
                    `${attempt.score}%`,
                  ]),
                },
              }
            : { text: "Nenhum simulado finalizado." }),
        },
        {
          heading: "Trilhas, do maior para o menor progresso",
          ...(tracks.length
            ? {
                table: {
                  head: ["Trilha", "Aulas", "Tempo", "Progresso"],
                  widths: [3.4, 1, 1, 0.9],
                  rows: tracks.map((track) => [
                    track.title,
                    `${track.completed} de ${track.total}`,
                    formatMinutes(track.minutes),
                    `${track.progress}%`,
                  ]),
                },
              }
            : { text: "Nenhuma trilha iniciada." }),
        },
      ];

      await downloadReport({
        title: "Relatório de desempenho",
        subtitle: name
          ? `${name} · histórico consolidado de simulados e trilhas`
          : "Histórico consolidado de simulados e trilhas",
        blocks,
        note: "Notas e progresso apurados a partir dos simulados finalizados e das aulas concluídas na plataforma.",
        filename: "pilaris-desempenho",
        meta: "Desempenho do estudante",
        footer: "Documento gerado no Pilaris a partir do seu histórico de estudos.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <GlassButton variant="glass" size="sm" className="shrink-0" disabled={busy} onClick={generate}>
      {busy ? (
        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.9} />
      ) : (
        <FileDown className="h-4 w-4" strokeWidth={1.9} />
      )}
      {busy ? "Gerando PDF" : "Relatório PDF"}
    </GlassButton>
  );
}