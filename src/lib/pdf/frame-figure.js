// Desenho vetorial da estrutura inteira: geometria, tensões, deformada e diagramas.
import { fmt } from "../calculos.js";
import { memberProps } from "../frame/materials.js";
import { pdfText } from "./text.js";

const ORANGE = [224, 122, 12];
const DARK = [45, 45, 50];
const RED = [205, 30, 30];

const mix = (color, share) => color.map((channel) => Math.round(232 + (channel - 232) * share));

/** Cor da fibra: laranja em tração, cinza-escuro em compressão, vermelho acima do limite. */
export const stressColor = (value, max, over) =>
  over ? RED : mix(value > 0 ? ORANGE : DARK, 0.15 + 0.85 * Math.min(1, Math.abs(value) / (max || 1)));

function fit(nodes, box, pad) {
  const xs = nodes.map((node) => node.x);
  const ys = nodes.map((node) => node.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min((box.w - 2 * pad) / Math.max(x1 - x0, 1), (box.h - 2 * pad) / Math.max(y1 - y0, 1));
  return {
    scale,
    x0, x1, y0, y1,
    X: (x) => box.x + box.w / 2 + (x - (x0 + x1) / 2) * scale,
    Y: (y) => box.y + box.h / 2 - (y - (y0 + y1) / 2) * scale,
  };
}

function label(doc, text, x, y, { size = 7.5, align = "center", bold = false } = {}) {
  doc.setFont("helvetica", bold ? "bold" : "normal");
  doc.setFontSize(size);
  const value = pdfText(text);
  const width = doc.getTextWidth(value);
  const left = align === "center" ? x - width / 2 : align === "right" ? x - width : x;
  doc.setFillColor(255);
  doc.rect(left - 0.5, y - size * 0.29, width + 1, size * 0.38, "F");
  doc.setTextColor(25);
  doc.text(value, left, y);
}

function arrow(doc, x1, y1, x2, y2, width = 0.3) {
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const head = 1.2 + width;
  doc.setLineWidth(width);
  doc.line(x1, y1, x2 - ux * head, y2 - uy * head);
  const [bx, by] = [x2 - ux * head * 1.5, y2 - uy * head * 1.5];
  doc.triangle(x2, y2, bx - uy * head * 0.6, by + ux * head * 0.6, bx + uy * head * 0.6, by - ux * head * 0.6, "F");
}

function support(doc, type, x, y) {
  doc.setDrawColor(25);
  doc.setLineWidth(0.35);
  if (type === "fixed") {
    doc.line(x - 4, y, x + 4, y);
    for (let k = -4; k < 4; k += 1.6) doc.line(x + k + 1.4, y, x + k, y + 1.8);
    return;
  }
  doc.setFillColor(255);
  doc.triangle(x, y, x - 2.4, y + 3.6, x + 2.4, y + 3.6, "FD");
  doc.line(x - 3.6, y + (type === "roller" ? 4.8 : 3.6), x + 3.6, y + (type === "roller" ? 4.8 : 3.6));
}

/** Linhas de cota encadeadas na base e à esquerda. */
function dimensions(doc, view, nodes) {
  const levels = (key) => [...new Set(nodes.map((node) => Number(node[key].toFixed(3))))].sort((a, b) => a - b);
  doc.setDrawColor(130);
  doc.setLineWidth(0.2);
  const y = view.Y(view.y0) + 11;
  const x = view.X(view.x0) - 11;
  const xs = levels("x");
  const ys = levels("y");
  xs.forEach((value) => doc.line(view.X(value), y - 1.3, view.X(value), y + 1.3));
  ys.forEach((value) => doc.line(x - 1.3, view.Y(value), x + 1.3, view.Y(value)));
  if (xs.length > 1) doc.line(view.X(xs[0]), y, view.X(xs.at(-1)), y);
  if (ys.length > 1) doc.line(x, view.Y(ys[0]), x, view.Y(ys.at(-1)));
  xs.slice(1).forEach((value, k) => label(doc, fmt(value - xs[k], 2), (view.X(value) + view.X(xs[k])) / 2, y + 0.9, { size: 6.5 }));
  ys.slice(1).forEach((value, k) => label(doc, fmt(value - ys[k], 2), x, (view.Y(value) + view.Y(ys[k])) / 2 + 0.8, { size: 6.5 }));
}

function loads(doc, view, model, byId) {
  doc.setDrawColor(100);
  doc.setFillColor(100);
  model.members.forEach((member) => {
    const a = byId.get(member.a);
    const b = byId.get(member.b);
    if (!(member.q > 0) || Math.abs(a.x - b.x) < 1e-6) return;
    const [x1, x2, y1, y2] = [view.X(a.x), view.X(b.x), view.Y(a.y) - 2.5, view.Y(b.y) - 2.5];
    const count = Math.max(2, Math.round(Math.abs(x2 - x1) / 6));
    doc.setDrawColor(100);
    doc.setLineWidth(0.3);
    doc.line(x1, y1 - 5, x2, y2 - 5);
    for (let k = 0; k <= count; k += 1) {
      const x = x1 + ((x2 - x1) * k) / count;
      const y = y1 + ((y2 - y1) * k) / count;
      doc.setFillColor(100);
      arrow(doc, x, y - 5, x, y, 0.2);
    }
    label(doc, `${fmt(member.q, 1)} kN/m`, (x1 + x2) / 2, (y1 + y2) / 2 - 6.2, { size: 7 });
  });
  model.nodes.forEach((node) => {
    const [x, y] = [view.X(node.x), view.Y(node.y)];
    doc.setDrawColor(20);
    doc.setFillColor(20);
    if (node.fy) {
      const down = Math.sign(node.fy);
      arrow(doc, x, y - 11 * down, x, y - 1.5 * down, 0.6);
      label(doc, `${fmt(Math.abs(node.fy), 1)} kN`, x + 2, y - 9 * down, { align: "left", size: 7 });
    }
    if (node.fx) {
      const right = Math.sign(node.fx);
      doc.setFillColor(20);
      arrow(doc, x - 11 * right, y, x - 1.5 * right, y, 0.6);
      label(doc, `${fmt(Math.abs(node.fx), 1)} kN`, x - 8 * right, y - 2, { size: 7 });
    }
  });
}

function stresses(doc, view, item, member, max) {
  const { samples, props } = item;
  const first = samples[0];
  const last = samples.at(-1);
  const length = Math.hypot(last.x - first.x, last.y - first.y);
  // Normal da barra no papel, apontando para a fibra superior.
  const nx = -(last.y - first.y) / length;
  const ny = -(last.x - first.x) / length;
  const thick = Math.min(6, Math.max(2, props.h * view.scale));
  samples.slice(1).forEach((sample, k) => {
    const prev = samples[k];
    [["top", 1], ["bottom", -1]].forEach(([fiber, side]) => {
      const value = (sample[fiber] + prev[fiber]) / 2;
      const over = (props.crack ? -value : Math.abs(value)) * 1.4 > props.limit;
      doc.setDrawColor(...stressColor(value, max, over));
      doc.setLineWidth(thick / 2);
      const [ox, oy] = [(nx * thick * side) / 4, (ny * thick * side) / 4];
      doc.line(view.X(prev.x) + ox, view.Y(prev.y) + oy, view.X(sample.x) + ox, view.Y(sample.y) + oy);
    });
  });
}

function polyline(doc, points) {
  points.slice(1).forEach(([x, y], k) => doc.line(points[k][0], points[k][1], x, y));
}

/** Diagrama sobre a barra. O momento vai para o lado tracionado; V e N, para o lado de cima. */
function diagram(doc, view, item, field, max) {
  const { samples } = item;
  const first = samples[0];
  const last = samples.at(-1);
  const length = Math.hypot(last.x - first.x, last.y - first.y);
  const nx = -(last.y - first.y) / length;
  const ny = -(last.x - first.x) / length;
  const factor = ((field === "M" ? -1 : 1) * 11) / (max || 1);
  const points = samples.map((sample) => [
    view.X(sample.x) + nx * sample[field] * factor,
    view.Y(sample.y) + ny * sample[field] * factor,
  ]);
  doc.setDrawColor(...ORANGE);
  doc.setLineWidth(0.12);
  samples.forEach((sample, k) => k % 2 === 0 && doc.line(view.X(sample.x), view.Y(sample.y), ...points[k]));
  doc.setLineWidth(0.4);
  polyline(doc, points);
  const peak = samples.reduce((best, sample, k) => (Math.abs(sample[field]) > Math.abs(samples[best][field]) ? k : best), 0);
  return () => label(doc, fmt(samples[peak][field], 1), points[peak][0], points[peak][1] + 0.9, { size: 6.8 });
}

/** `mode`: geometria, tensoes, deformada, M, V ou N. */
export function frameFigure({ model, names, members = [], mode, height = 84 }) {
  return {
    height,
    draw(doc, box) {
      const byId = new Map(model.nodes.map((node) => [node.id, node]));
      const view = fit(model.nodes, box, mode === "geometria" ? 19 : 15);
      const all = members.flatMap((item) => item.samples);
      const peak = (read) => Math.max(1e-9, ...all.map((sample) => Math.abs(read(sample))));
      const texts = [];

      model.members.forEach((member) => {
        const a = byId.get(member.a);
        const b = byId.get(member.b);
        const [x1, y1, x2, y2] = [view.X(a.x), view.Y(a.y), view.X(b.x), view.Y(b.y)];
        const geometry = mode === "geometria";
        if (mode === "deformada") doc.setLineDashPattern([1.2, 1.2], 0);
        doc.setDrawColor(geometry ? 150 : 175);
        doc.setLineWidth(geometry ? Math.min(6, Math.max(1.2, memberProps(member).h * view.scale)) : 0.4);
        doc.line(x1, y1, x2, y2);
        doc.setLineDashPattern([], 0);
        const vertical = Math.abs(y2 - y1) > Math.abs(x2 - x1);
        texts.push(() =>
          label(doc, names.get(member.id), (x1 + x2) / 2 + (vertical ? 5.5 : 0), (y1 + y2) / 2 + (vertical ? 1 : 6), { bold: true, size: 8 }),
        );
      });

      if (mode === "geometria") {
        loads(doc, view, model, byId);
        dimensions(doc, view, model.nodes);
      } else if (mode === "tensoes") {
        const max = peak((sample) => Math.max(Math.abs(sample.top), Math.abs(sample.bottom)));
        members.forEach((item) => stresses(doc, view, item, null, max));
      } else if (mode === "deformada") {
        const factor = 7 / (view.scale * peak((sample) => Math.hypot(sample.dx, sample.dy)));
        doc.setDrawColor(20);
        doc.setLineWidth(0.7);
        members.forEach((item) =>
          polyline(doc, item.samples.map((s) => [view.X(s.x + s.dx * factor), view.Y(s.y + s.dy * factor)])),
        );
        texts.push(() => label(doc, `Deslocamentos ampliados ${fmt(factor, 0)} vezes`, box.x + box.w, box.y + box.h - 1, { align: "right", size: 7 }));
      } else {
        const max = peak((sample) => sample[mode]);
        members.forEach((item) => texts.push(diagram(doc, view, item, mode, max)));
      }

      model.nodes.forEach((node) => node.support && support(doc, node.support, view.X(node.x), view.Y(node.y)));
      texts.forEach((write) => write());
    },
  };
}