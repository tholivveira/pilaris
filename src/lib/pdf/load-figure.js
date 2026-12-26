// Três gráficos lado a lado: tensão, deformação e deslocamento em função da carga.
import { fmt } from "../calculos.js";
import { pdfText } from "./text.js";

const ORANGE = [224, 122, 12];
const DARK = [30, 30, 30];

function panel(doc, area, { title, points, end, series, limit, digits }) {
  const top = Math.max(1e-6, limit ?? 0, ...points.flatMap((point) => series.map(([field]) => point[field]))) * 1.08;
  const X = (factor) => area.x + (factor / end) * area.w;
  const Y = (value) => area.y + area.h - (value / top) * area.h;
  const text = (value, x, y, align = "left") => doc.text(pdfText(value), x, y, { align });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(30);
  text(title, area.x, area.y - 4);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  doc.setTextColor(105);
  doc.setLineWidth(0.2);
  doc.setDrawColor(150);
  doc.line(area.x, area.y, area.x, area.y + area.h);
  doc.line(area.x, area.y + area.h, area.x + area.w, area.y + area.h);
  text(fmt(top, digits), area.x + 1, area.y + 1);
  text("0%", area.x, area.y + area.h + 4);
  text(`${fmt(end * 100, 0)}%`, area.x + area.w, area.y + area.h + 4, "right");

  const dashed = (x1, y1, x2, y2, color) => {
    doc.setDrawColor(...color);
    doc.setLineDashPattern([1.2, 1], 0);
    doc.line(x1, y1, x2, y2);
    doc.setLineDashPattern([], 0);
  };
  dashed(X(1), area.y, X(1), area.y + area.h, [150, 150, 150]);
  if (limit) dashed(area.x, Y(limit), area.x + area.w, Y(limit), [205, 30, 30]);

  doc.setLineWidth(0.45);
  series.forEach(([field, color]) => {
    doc.setDrawColor(...color);
    points.slice(1).forEach((point, k) => doc.line(X(points[k].factor), Y(points[k][field]), X(point.factor), Y(point[field])));
  });
}

export function loadFigure({ points, end, limit }) {
  const panels = [
    { title: "Tensão (MPa)", digits: 1, limit, series: [["tension", ORANGE], ["compression", DARK]] },
    { title: "Deformação (10^-6)", digits: 0, series: [["tensionStrain", ORANGE], ["compressionStrain", DARK]] },
    { title: "Deslocamento (mm)", digits: 2, series: [["displacement", ORANGE]] },
  ];
  return {
    height: 54,
    draw(doc, box) {
      const gap = 9;
      const w = (box.w - gap * 2) / 3;
      panels.forEach((item, k) => panel(doc, { x: box.x + k * (w + gap), y: box.y + 8, w, h: box.h - 15 }, { ...item, points, end }));
    },
  };
}