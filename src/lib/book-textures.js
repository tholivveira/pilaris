import * as THREE from "three";

const SERIF = '"Playfair Display", Georgia, serif';
const SANS = '"Plus Jakarta Sans", Arial, sans-serif';
const PAGE = { width: 1024, height: 1500 };

function paint(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function wrap(ctx, text, maxWidth) {
  const lines = [];
  let line = "";
  String(text).split(/\s+/).forEach((word) => {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  });
  if (line) lines.push(line);
  return lines;
}

/** Reduz a fonte até o texto caber no número de linhas. */
function fitText(ctx, text, { family, weight, size, min, maxWidth, maxLines }) {
  let current = size;
  let lines = [];
  for (; current >= min; current -= 4) {
    ctx.font = `${weight} ${current}px ${family}`;
    lines = wrap(ctx, text, maxWidth);
    if (lines.length <= maxLines && lines.every((line) => ctx.measureText(line).width <= maxWidth)) break;
  }
  return { size: Math.max(current, min), lines };
}

function board(ctx, width, height, cover) {
  const gradient = ctx.createLinearGradient(0, 0, width * 0.3, height);
  gradient.addColorStop(0, cover.from);
  gradient.addColorStop(1, cover.to);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function truss(ctx, x, y, width, height) {
  const step = width / 6;
  ctx.beginPath();
  ctx.moveTo(x, y + height);
  ctx.lineTo(x + width, y + height);
  ctx.moveTo(x + step, y);
  ctx.lineTo(x + width - step, y);
  for (let index = 0; index < 6; index += 1) {
    const low = index % 2 === 0;
    ctx.moveTo(x + step * index, low ? y + height : y);
    ctx.lineTo(x + step * (index + 1), low ? y : y + height);
  }
  ctx.stroke();
}

export const coverTexture = (book, cover) =>
  paint(PAGE.width, PAGE.height, (ctx) => {
    board(ctx, PAGE.width, PAGE.height, cover);
    ctx.fillStyle = ctx.strokeStyle = cover.ink;

    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 3;
    ctx.strokeRect(92, 64, PAGE.width - 156, PAGE.height - 128);

    ctx.globalAlpha = 0.6;
    ctx.font = `700 30px ${SANS}`;
    ctx.fillText("P I L A R I S", 148, 158);

    ctx.globalAlpha = 1;
    const title = fitText(ctx, book.title, {
      family: SERIF, weight: 600, size: 112, min: 56, maxWidth: 740, maxLines: 6,
    });
    title.lines.forEach((line, index) => ctx.fillText(line, 148, 310 + index * title.size * 1.16));

    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 4;
    truss(ctx, 148, 1070, 728, 110);

    ctx.globalAlpha = 0.8;
    const author = fitText(ctx, book.author, {
      family: SANS, weight: 600, size: 42, min: 26, maxWidth: 728, maxLines: 2,
    });
    author.lines.slice(0, 2).forEach((line, index) => ctx.fillText(line, 148, 1300 + index * author.size * 1.3));
  });

export const backTexture = (book, cover) =>
  paint(PAGE.width, PAGE.height, (ctx) => {
    board(ctx, PAGE.width, PAGE.height, cover);
    ctx.fillStyle = ctx.strokeStyle = cover.ink;
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 3;
    ctx.strokeRect(64, 64, PAGE.width - 156, PAGE.height - 128);

    ctx.globalAlpha = 1;
    const title = fitText(ctx, book.title, {
      family: SERIF, weight: 600, size: 68, min: 44, maxWidth: 740, maxLines: 4,
    });
    let y = 190;
    title.lines.forEach((line) => {
      ctx.fillText(line, 124, y);
      y += title.size * 1.2;
    });

    ctx.globalAlpha = 0.85;
    ctx.font = `400 46px ${SANS}`;
    y += 50;
    wrap(ctx, book.summary, 740).forEach((line) => {
      if (y > 1230) return;
      ctx.fillText(line, 124, y);
      y += 70;
    });

    ctx.globalAlpha = 0.6;
    ctx.font = `600 34px ${SANS}`;
    ctx.fillText([book.shelf, book.pages ? `${book.pages} páginas` : null].filter(Boolean).join(" · "), 124, 1310, 740);
    ctx.font = `700 30px ${SANS}`;
    ctx.fillText("P I L A R I S", 124, 1375);
  });

export const boardTexture = (cover) => paint(64, 96, (ctx) => board(ctx, 64, 96, cover));

export const spineTexture = (book, cover, ratio) => {
  const width = Math.max(64, Math.round(PAGE.height * ratio));
  return paint(width, PAGE.height, (ctx) => {
    board(ctx, width, PAGE.height, cover);
    ctx.fillStyle = cover.ink;
    ctx.globalAlpha = 0.4;
    ctx.fillRect(0, 90, width, 4);
    ctx.fillRect(0, PAGE.height - 94, width, 4);
    ctx.globalAlpha = 1;
    ctx.translate(width / 2, PAGE.height / 2);
    ctx.rotate(Math.PI / 2);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `600 ${Math.min(72, width * 0.5)}px ${SERIF}`;
    ctx.fillText(book.title, 0, 0, PAGE.height - 260);
  });
};

export const edgeTexture = (vertical) =>
  paint(128, 128, (ctx) => {
    ctx.fillStyle = "#f6f2e9";
    ctx.fillRect(0, 0, 128, 128);
    for (let at = 0; at < 128; at += 4) {
      ctx.fillStyle = at % 8 ? "#d8d1c2" : "#c9c1b0";
      if (vertical) ctx.fillRect(at, 0, 1.5, 128);
      else ctx.fillRect(0, at, 128, 1.5);
    }
  });

export const pageTexture = ({ heading, paragraphs = [], rows = [], bullets = false, title = false, ruled = false }, number) =>
  paint(PAGE.width, PAGE.height, (ctx) => {
    ctx.fillStyle = "#f8f5ee";
    ctx.fillRect(0, 0, PAGE.width, PAGE.height);
    // Sombra junto à costura: à esquerda nas páginas ímpares, à direita nas pares.
    const inner = number % 2 ? 0 : PAGE.width;
    const gutter = ctx.createLinearGradient(inner, 0, Math.abs(inner - 150), 0);
    gutter.addColorStop(0, "rgba(60, 48, 30, 0.28)");
    gutter.addColorStop(1, "rgba(60, 48, 30, 0)");
    ctx.fillStyle = gutter;
    ctx.fillRect(0, 0, PAGE.width, PAGE.height);

    ctx.fillStyle = "#1b1b1e";
    const head = fitText(ctx, heading, {
      family: SERIF, weight: 600, size: title ? 96 : 66, min: 44, maxWidth: 780, maxLines: title ? 5 : 2,
    });
    let y = title ? 420 : 210;
    head.lines.forEach((line) => {
      ctx.fillText(line, 120, y);
      y += head.size * 1.18;
    });
    ctx.fillRect(120, y - 34, 90, 4);
    y += 66;

    ctx.font = `600 ${title ? 44 : 50}px ${SANS}`;
    const indent = bullets ? 46 : 0;
    paragraphs.forEach((paragraph) => {
      wrap(ctx, paragraph, 780 - indent).forEach((line, index) => {
        if (y > PAGE.height - 170) return;
        if (bullets && index === 0) ctx.fillRect(122, y - 18, 12, 12);
        ctx.fillText(line, 120 + indent, y);
        y += 70;
      });
      y += 26;
    });

    rows.forEach(([label, value]) => {
      if (y > PAGE.height - 170) return;
      ctx.font = `600 44px ${SANS}`;
      const width = ctx.measureText(value).width;
      ctx.textAlign = "right";
      ctx.fillText(value, 900, y, 540);
      ctx.textAlign = "left";
      ctx.font = `600 44px ${SANS}`;
      ctx.fillText(label, 120, y, 750 - Math.min(width, 540));
      ctx.globalAlpha = 0.25;
      ctx.fillRect(120, y + 28, 780, 2);
      ctx.globalAlpha = 1;
      y += 100;
    });

    if (ruled) {
      ctx.globalAlpha = 0.25;
      for (; y < PAGE.height - 160; y += 78) ctx.fillRect(120, y, 780, 2);
      ctx.globalAlpha = 1;
    }

    ctx.globalAlpha = 0.55;
    ctx.font = `500 30px ${SANS}`;
    ctx.textAlign = "center";
    ctx.fillText(String(number), PAGE.width / 2, PAGE.height - 80);
  });