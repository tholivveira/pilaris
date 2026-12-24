// Gráfico de um valor ao longo do tempo da simulação.
import { fmt } from "../calculos.js";
import { pdfText } from "./text.js";

export function timeFigure({ history, field, factor = 1, title, unit, digits, limit }) {
  return {
    height: 40,
    draw(doc, box) {
      const values = history.map((point) => point[field] * factor);
      const top = Math.max(0, ...values, limit ?? 0) || 1;
      const bottom = Math.min(0, ...values);
      const end = history.at(-1).t || 1;
      const area = { x: box.x + 15, y: box.y + 6, w: box.w - 17, h: box.h - 13 };
      const X = (t) => area.x + (t / end) * area.w;
      const Y = (value) => area.y + ((top - value) / (top - bottom)) * area.h;
      const text = (value, x, y, align = "right") => doc.text(pdfText(value), x, y, { align });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(30);
      text(`${title} (${unit})`, box.x, box.y + 2.5, "left");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.8);
      doc.setTextColor(105);
      doc.setLineWidth(0.15);
      doc.setDrawColor(215);
      [top, 0, bottom].filter((value, k, list) => list.indexOf(value) === k).forEach((value) => {
        doc.line(area.x, Y(value), area.x + area.w, Y(value));
        text(fmt(value, digits), area.x - 1.5, Y(value) + 0.9);
      });
      [0, 0.25, 0.5, 0.75, 1].forEach((share) =>
        text(`${fmt(end * share, 2)} s`, X(end * share), area.y + area.h + 4, share === 0 ? "left" : share === 1 ? "right" : "center"),
      );
      if (limit !== undefined) {
        doc.setDrawColor(205, 30, 30);
        doc.setLineDashPattern([1.5, 1], 0);
        doc.line(area.x, Y(limit), area.x + area.w, Y(limit));
        doc.setLineDashPattern([], 0);
      }
      doc.setDrawColor(224, 122, 12);
      doc.setLineWidth(0.3);
      values.slice(1).forEach((value, k) => doc.line(X(history[k].t), Y(values[k]), X(history[k + 1].t), Y(value)));
    },
  };
}