// Ficha de uma barra: elevação, seção transversal e gráficos ao longo do comprimento.
import { fmt } from "../calculos.js";
import { PROFILES } from "../frame/materials.js";
import { pdfText } from "./text.js";

const write = (doc, text, x, y, size = 7, options = {}) => {
  doc.setFont("helvetica", options.bold ? "bold" : "normal");
  doc.setFontSize(size);
  doc.setTextColor(options.gray ?? 30);
  doc.text(pdfText(text), x, y, { align: options.align ?? "center", angle: options.angle ?? 0 });
};

/** Barra no ângulo e nas proporções reais, com a cota do comprimento. */
function elevation(doc, item, box) {
  const { samples, L, props } = item;
  const first = samples[0];
  const last = samples.at(-1);
  const c = (last.x - first.x) / L;
  const s = (last.y - first.y) / L;
  const spanX = Math.abs(c) * L + Math.abs(s) * props.h;
  const spanY = Math.abs(s) * L + Math.abs(c) * props.h;
  const scale = Math.min((box.w - 24) / spanX, (box.h - 12) / spanY);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const at = (along, across) => [cx + (c * along - s * across) * scale, cy - (s * along + c * across) * scale];
  const [l, h] = [L / 2, props.h / 2];
  const corners = [at(-l, h), at(l, h), at(l, -h), at(-l, -h)];

  doc.setFillColor(222);
  doc.setDrawColor(25);
  doc.setLineWidth(0.35);
  doc.lines(
    corners.slice(1).map(([x, y], k) => [x - corners[k][0], y - corners[k][1]]),
    corners[0][0],
    corners[0][1],
    [1, 1],
    "FD",
    true,
  );
  doc.setLineDashPattern([2, 1], 0);
  doc.setDrawColor(130);
  doc.setLineWidth(0.15);
  doc.line(...at(-l, 0), ...at(l, 0));
  doc.setLineDashPattern([], 0);

  const off = -h - 4 / scale;
  const [p, q] = [at(-l, off), at(l, off)];
  doc.line(...p, ...q);
  [-l, l].forEach((along) => doc.line(...at(along, off - 1 / scale), ...at(along, off + 1 / scale)));
  const [mx, my] = at(0, off - 3.4 / scale);
  write(doc, `L = ${fmt(L, 2)} m`, Math.abs(s) > 0.9 ? mx + 6 : mx, my + 1);
}

function section(doc, member, box) {
  const steel = member.material === "aco";
  const { h, b } = steel ? PROFILES[member.profile] : { h: member.h, b: member.bw };
  const scale = Math.min((box.w - 22) / b, (box.h - 12) / h);
  const [w, t] = [b * scale, h * scale];
  const x = box.x + box.w / 2 - w / 2;
  const y = box.y + (box.h - 6) / 2 - t / 2;
  doc.setFillColor(222);
  doc.setDrawColor(25);
  doc.setLineWidth(0.35);
  if (steel) {
    // Perfil I esquemático: as espessuras não estão no catálogo do editor.
    const plate = Math.max(1, t * 0.05);
    doc.rect(x, y, w, plate, "FD");
    doc.rect(x, y + t - plate, w, plate, "FD");
    doc.rect(x + w / 2 - plate / 3, y + plate, (plate * 2) / 3, t - 2 * plate, "FD");
  } else {
    doc.rect(x, y, w, t, "FD");
  }
  write(doc, `${fmt(b, 1)} cm`, x + w / 2, y + t + 4);
  write(doc, `${fmt(h, 1)} cm`, x + w + 1.5, y + t / 2 + 1, 7, { align: "left" });
}

function plot(doc, { title, unit, digits, lines }, item, box) {
  const values = lines.flatMap(({ read }) => item.samples.map(read));
  const top = Math.max(0, ...values);
  const bottom = Math.min(0, ...values);
  const range = top - bottom || 1;
  const area = { x: box.x + 1, y: box.y + 5, w: box.w - 2, h: box.h - 10 };
  const X = (pos) => area.x + (pos / item.L) * area.w;
  const Y = (value) => area.y + ((top - value) / range) * area.h;

  write(doc, `${title} (${unit})`, box.x + 1, box.y + 2.5, 6.8, { align: "left", bold: true });
  lines.forEach(({ read, color }) => {
    doc.setDrawColor(...color);
    doc.setLineWidth(0.1);
    if (lines.length === 1) item.samples.forEach((s) => doc.line(X(s.pos), Y(0), X(s.pos), Y(read(s))));
    doc.setLineWidth(0.4);
    item.samples.slice(1).forEach((s, k) => {
      const prev = item.samples[k];
      doc.line(X(prev.pos), Y(read(prev)), X(s.pos), Y(read(s)));
    });
  });
  doc.setDrawColor(90);
  doc.setLineWidth(0.2);
  doc.line(area.x, Y(0), area.x + area.w, Y(0));
  write(doc, `máx ${fmt(top, digits)}  mín ${fmt(bottom, digits)}`, box.x + 1, box.y + box.h - 1, 6.2, { align: "left", gray: 95 });
}

const DARK = [45, 45, 50];
const ORANGE = [224, 122, 12];

export function memberFigure({ item, member }) {
  const first = item.samples[0];
  const last = item.samples.at(-1);
  const c = (last.x - first.x) / item.L;
  const s = (last.y - first.y) / item.L;
  const plots = [
    { title: "Momento", unit: "kN·m", digits: 1, lines: [{ read: (p) => p.M, color: ORANGE }] },
    { title: "Cortante", unit: "kN", digits: 1, lines: [{ read: (p) => p.V, color: ORANGE }] },
    { title: "Normal", unit: "kN", digits: 1, lines: [{ read: (p) => p.N, color: ORANGE }] },
    { title: "Tensões sup./inf.", unit: "MPa", digits: 2, lines: [{ read: (p) => p.top, color: DARK }, { read: (p) => p.bottom, color: ORANGE }] },
    { title: "Desloc. transv.", unit: "mm", digits: 2, lines: [{ read: (p) => (-p.dx * s + p.dy * c) * 1000, color: DARK }] },
  ];

  return {
    height: 70,
    draw(doc, box) {
      doc.setDrawColor(222);
      doc.setLineWidth(0.2);
      doc.roundedRect(box.x, box.y, box.w, box.h, 2, 2, "S");
      doc.line(box.x + 122, box.y + 3, box.x + 122, box.y + 35);
      doc.line(box.x + 3, box.y + 38, box.x + box.w - 3, box.y + 38);
      elevation(doc, item, { x: box.x, y: box.y, w: 122, h: 36 });
      section(doc, member, { x: box.x + 122, y: box.y + 2, w: box.w - 122, h: 36 });
      const width = (box.w - 4) / plots.length;
      plots.forEach((spec, k) => plot(doc, spec, item, { x: box.x + 2 + k * width, y: box.y + 40, w: width, h: 29 }));
    },
  };
}