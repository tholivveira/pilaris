const MARGIN = 16;
const PAGE_W = 210;
const PAGE_H = 297;
const CONTENT_W = PAGE_W - MARGIN * 2;

// As fontes padrão do PDF só têm caracteres latinos: símbolos técnicos viram texto equivalente.
const SYMBOLS = {
  α: "alfa", β: "beta", γ: "gama", δ: "delta", ε: "epsilon", η: "eta", θ: "teta", λ: "lambda", μ: "µ", ν: "nu",
  π: "pi", ρ: "rho", σ: "sigma", τ: "tau", φ: "phi", ϕ: "phi", ψ: "psi", ω: "omega", Δ: "Delta", Σ: "Soma", Φ: "Phi",
  Ω: "Omega", "≤": "<=", "≥": ">=", "≠": "!=", "≈": "~", "≅": "~", "−": "-", "√": "raiz de ", "∞": "infinito",
  "→": "->", "⇒": "=>", "∑": "Soma", "∫": "integral de ", "′": "'", "″": '"', "⁴": "^4", "⁵": "^5", "⁶": "^6", "⁻": "^-",
};
const pdfText = (value) =>
  [...String(value).normalize("NFC")]
    .map((char) => SYMBOLS[char] ?? (/[\n\u0020-\u007e\u00a0-\u00ff–—‘’“”•…€™]/.test(char) ? char : char.normalize("NFKD")))
    .join("")
    .replace(/[^\n\u0020-\u007e\u00a0-\u00ff–—‘’“”•…€™]/g, "");

export async function downloadReport({
  title,
  subtitle,
  blocks = [],
  note = "",
  filename = "pilaris-relatorio",
  meta = "Laboratório de Engenharia",
  footer = "Documento gerado no Pilaris — confira sempre as hipóteses adotadas.",
}) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = MARGIN + 4;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(12, 12, 12);
  doc.text(pdfText(title), MARGIN, y);

  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(110, 110, 110);
  if (subtitle) {
    doc.text(doc.splitTextToSize(pdfText(subtitle), CONTENT_W), MARGIN, y);
    y += 5;
  }
  const stamp = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
  doc.text(`Pilaris · ${meta} · ${stamp}`, MARGIN, y);

  y += 3;
  doc.setDrawColor(205);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 9;

  const ensure = (needed) => {
    if (y + needed > PAGE_H - 16) {
      doc.addPage();
      y = MARGIN + 4;
    }
  };

  blocks.forEach((block) => {
    ensure(18);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(95, 95, 95);
    doc.setCharSpace(0.5);
    doc.text(pdfText(block.heading).toUpperCase(), MARGIN, y);
    doc.setCharSpace(0);
    y += 3;
    doc.setDrawColor(225);
    doc.line(MARGIN, y, PAGE_W - MARGIN, y);
    y += 6;

    (block.rows || []).forEach(([label, value]) => {
      ensure(8);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(108, 108, 108);
      doc.text(pdfText(label), MARGIN, y);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 15, 15);
      doc.text(pdfText(value), PAGE_W - MARGIN, y, { align: "right" });
      y += 5.8;
    });

    if (block.text) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(95, 95, 95);
      doc.splitTextToSize(pdfText(block.text), CONTENT_W).forEach((line) => {
        ensure(6);
        doc.text(line, MARGIN, y);
        y += 4.8;
      });
    }

    y += 5;
  });

  if (note) {
    ensure(14);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.5);
    doc.setTextColor(120, 120, 120);
    doc.splitTextToSize(pdfText(note), CONTENT_W).forEach((line) => {
      ensure(6);
      doc.text(line, MARGIN, y);
      y += 4.6;
    });
  }

  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(155, 155, 155);
    doc.text(footer, MARGIN, PAGE_H - 10);
    doc.text(`${page}/${pages}`, PAGE_W - MARGIN, PAGE_H - 10, { align: "right" });
  }

  doc.save(`${filename}.pdf`);
}