import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import { downloadReport } from "@/lib/report";
import { formatMinutes } from "@/lib/study-metrics";

const shortDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
};

const trim = (text, max = 46) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

export default function PerformanceReportButton({ stats, name }) {
  const [busy, setBusy] = useState(false);
  const { totals, tracks = [], attempts = [] } = stats;

  const generate = async () => {
    setBusy(true);
    try {
      const blocks = [
        {
          heading: "Resumo",
          rows: [
            ["Tempo total de estudo", formatMinutes(totals.minutes)],
            ["Aulas concluídas", `${totals.lessons_done} de ${totals.lessons_total}`],
            ["Simulados finalizados", String(totals.attempts)],
            ["Média nos simulados", totals.avg_score === null ? "—" : `${totals.avg_score}%`],
          ],
        },
        {
          heading: "Simulados · ordem decrescente de nota",
          rows: attempts.length
            ? attempts.map((attempt) => [
                `${trim(attempt.quiz_title)} · ${shortDate(attempt.finished_at)}`,
                `${attempt.score}% · ${attempt.correct_count}/${attempt.total}`,
              ])
            : [["Nenhum simulado finalizado", "—"]],
        },
        {
          heading: "Trilhas · ordem decrescente de progresso",
          rows: tracks.length
            ? tracks.map((track) => [
                trim(track.title),
                `${track.progress}% · ${track.completed}/${track.total} aulas · ${formatMinutes(track.minutes)}`,
              ])
            : [["Nenhuma trilha iniciada", "—"]],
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