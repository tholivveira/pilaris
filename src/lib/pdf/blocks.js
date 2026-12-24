// Peças que compõem um relatório: indicadores, pares, tabelas, textos e figuras.
import { pdfText } from "./text.js";

export const PAGE = { w: 210, h: 297, margin: 16, top: 24, bottom: 18 };
export const CONTENT_W = PAGE.w - PAGE.margin * 2;
const INK = 18;
const MUTED = 105;

const style = (doc, size, weight = "normal", gray = INK) => {
  doc.setFont("helvetica", weight);
  doc.setFontSize(size);
  doc.setTextColor(gray);
};

/** Altura mínima do início do bloco, para o título nunca ficar sozinho no fim da página. */
function firstPiece(block) {
  if (block.kpis) return 20;
  if (block.figure) return block.figure.height;
  if (block.table) return 16;
  return 10;
}

function heading(ctx, block) {
  const { doc } = ctx;
  ctx.ensure(12 + firstPiece(block));
  doc.setFillColor(INK);
  doc.rect(PAGE.margin, ctx.y - 3.6, 1.4, 4.6, "F");
  style(doc, 11.5, "bold");
  const lines = doc.splitTextToSize(pdfText(block.heading), CONTENT_W - 5);
  doc.text(lines, PAGE.margin + 4, ctx.y);
  ctx.y += lines.length * 5 + 2;
}

function kpis(ctx, items) {
  const { doc } = ctx;
  const columns = Math.min(items.length, items.length === 4 ? 4 : 3);
  const gap = 3;
  const width = (CONTENT_W - gap * (columns - 1)) / columns;
  items.forEach((item, index) => {
    const column = index % columns;
    if (column === 0) ctx.ensure(19);
    const x = PAGE.margin + column * (width + gap);
    doc.setFillColor(244);
    doc.roundedRect(x, ctx.y - 2, width, 16, 2, 2, "F");
    style(doc, 7.5, "normal", MUTED);
    doc.text(pdfText(item.label), x + 3.5, ctx.y + 3);
    style(doc, 13, "bold");
    const value = pdfText(item.value);
    doc.text(value, x + 3.5, ctx.y + 10);
    const end = x + 5 + doc.getTextWidth(value);
    style(doc, 8, "normal", MUTED);
    if (item.unit) doc.text(pdfText(item.unit), end, ctx.y + 10);
    if (column === columns - 1 || index === items.length - 1) ctx.y += 19;
  });
  ctx.y += 1;
}

function pairs(ctx, rows) {
  const { doc } = ctx;
  rows.forEach(([label, value]) => {
    style(doc, 9.5, "bold");
    const right = doc.splitTextToSize(pdfText(value), CONTENT_W * 0.56);
    const rightWidth = Math.max(...right.map((line) => doc.getTextWidth(line)));
    style(doc, 9.5, "normal", MUTED);
    const left = doc.splitTextToSize(pdfText(label), CONTENT_W - rightWidth - 6);
    const height = Math.max(left.length, right.length) * 4.4 + 2.2;
    ctx.ensure(height);
    doc.text(left, PAGE.margin, ctx.y);
    style(doc, 9.5, "bold");
    doc.text(right, PAGE.w - PAGE.margin, ctx.y, { align: "right" });
    ctx.y += height;
    doc.setDrawColor(234);
    doc.setLineWidth(0.15);
    doc.line(PAGE.margin, ctx.y - 4.2, PAGE.w - PAGE.margin, ctx.y - 4.2);
  });
}

function table(ctx, { head, rows, widths, align = [] }) {
  const { doc } = ctx;
  const parts = widths ?? head.map(() => 1);
  const sum = parts.reduce((total, part) => total + part, 0);
  const columns = parts.map((part) => (part / sum) * CONTENT_W);
  const side = (k) => align[k] ?? (k === 0 ? "left" : "right");

  const draw = (cells, { bold, fill, gray }) => {
    style(doc, 8, bold ? "bold" : "normal", gray);
    const wrapped = cells.map((cell, k) => doc.splitTextToSize(pdfText(cell), columns[k] - 3));
    const height = Math.max(...wrapped.map((lines) => lines.length)) * 3.5 + 2.6;
    if (ctx.ensure(height) && !bold) draw(head, { bold: true, fill: INK, gray: 255 });
    if (fill !== null) {
      doc.setFillColor(fill);
      doc.rect(PAGE.margin, ctx.y - 4, CONTENT_W, height, "F");
    }
    style(doc, 8, bold ? "bold" : "normal", gray);
    let x = PAGE.margin;
    wrapped.forEach((lines, k) => {
      const at = side(k) === "right" ? x + columns[k] - 1.5 : x + 1.5;
      doc.text(lines, at, ctx.y, { align: side(k) });
      x += columns[k];
    });
    ctx.y += height;
  };

  ctx.y += 1.5;
  draw(head, { bold: true, fill: INK, gray: 255 });
  rows.forEach((row, index) => draw(row, { bold: false, fill: index % 2 ? 246 : null, gray: 35 }));
  ctx.y += 1;
}

function paragraph(ctx, text) {
  const { doc } = ctx;
  style(doc, 9.2, "normal", 70);
  doc.splitTextToSize(pdfText(text), CONTENT_W).forEach((line) => {
    ctx.ensure(5);
    style(doc, 9.2, "normal", 70);
    doc.text(line, PAGE.margin, ctx.y);
    ctx.y += 4.7;
  });
}

function figure(ctx, { height, draw, caption }) {
  const { doc } = ctx;
  ctx.ensure(height + (caption ? 6 : 2));
  draw(doc, { x: PAGE.margin, y: ctx.y - 2, w: CONTENT_W, h: height });
  ctx.y += height + 2;
  if (caption) {
    style(doc, 7.8, "italic", MUTED);
    const lines = doc.splitTextToSize(pdfText(caption), CONTENT_W);
    doc.text(lines, PAGE.margin, ctx.y);
    ctx.y += lines.length * 3.6 + 1;
  }
}

export function drawBlock(ctx, block) {
  if (block.newPage) ctx.addPage();
  if (block.keep) ctx.ensure(block.keep);
  if (block.heading) heading(ctx, block);
  if (block.kpis) kpis(ctx, block.kpis);
  if (block.figure) figure(ctx, block.figure);
  if (block.table) table(ctx, block.table);
  if (block.rows) pairs(ctx, block.rows);
  if (block.text) paragraph(ctx, block.text);
  ctx.y += 5;
}