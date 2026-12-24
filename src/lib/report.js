import { CONTENT_W, PAGE, drawBlock } from "./pdf/blocks.js";
import { pdfText } from "./pdf/text.js";

/** Faixa de abertura: marca, título, subtítulo e data. Devolve onde o conteúdo começa. */
function opening(doc, { title, subtitle, meta }) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  const titleLines = doc.splitTextToSize(pdfText(title), CONTENT_W);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const subtitleLines = subtitle ? doc.splitTextToSize(pdfText(subtitle), CONTENT_W) : [];
  const height = 30 + titleLines.length * 8 + subtitleLines.length * 4.6;

  doc.setFillColor(13);
  doc.rect(0, 0, PAGE.w, height, "F");
  doc.setTextColor(255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setCharSpace(1);
  doc.text("PILARIS", PAGE.margin, 13);
  doc.setCharSpace(0);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(185);
  const stamp = new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
  doc.text(pdfText(`${meta} · ${stamp}`), PAGE.w - PAGE.margin, 13, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(255);
  doc.text(titleLines, PAGE.margin, 27);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(200);
  if (subtitleLines.length) doc.text(subtitleLines, PAGE.margin, 27 + titleLines.length * 8 - 1);
  return height + 12;
}

function pageFrames(doc, { title, footer }) {
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(135);
    doc.setDrawColor(215);
    doc.setLineWidth(0.2);
    if (page > 1) {
      doc.text("PILARIS", PAGE.margin, 11);
      doc.text(pdfText(title), PAGE.w - PAGE.margin, 11, { align: "right" });
      doc.line(PAGE.margin, 14, PAGE.w - PAGE.margin, 14);
    }
    doc.line(PAGE.margin, PAGE.h - 13, PAGE.w - PAGE.margin, PAGE.h - 13);
    doc.text(pdfText(footer), PAGE.margin, PAGE.h - 8.5);
    doc.text(`${page} de ${pages}`, PAGE.w - PAGE.margin, PAGE.h - 8.5, { align: "right" });
  }
}

/**
 * Gera e baixa um PDF. Cada bloco aceita `heading` e qualquer combinação de
 * `kpis`, `figure`, `table`, `rows` (pares) e `text`.
 */
export async function downloadReport({
  title,
  subtitle,
  blocks = [],
  note = "",
  filename = "pilaris-relatorio",
  meta = "Laboratório de Engenharia",
  footer = "Documento gerado no Pilaris. Confira sempre as hipóteses adotadas.",
}) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const ctx = {
    doc,
    y: opening(doc, { title, subtitle, meta }),
    addPage() {
      doc.addPage();
      ctx.y = PAGE.top;
    },
    /** Abre outra página se faltar espaço; devolve true quando abriu. */
    ensure(needed) {
      if (ctx.y + needed <= PAGE.h - PAGE.bottom) return false;
      ctx.addPage();
      return true;
    },
  };

  blocks.forEach((block) => drawBlock(ctx, block));
  if (note) drawBlock(ctx, { heading: "Observação", text: note });
  pageFrames(doc, { title, footer });
  doc.save(`${filename}.pdf`);
}