import * as THREE from "three";
import { arrows, rods, spread, textLabel, v } from "@/lib/element-parts";

const sizeText = (meters) =>
  meters < 1
    ? `${(meters * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} cm`
    : `${meters.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m`;

function concreteTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#e6e6e6";
  ctx.fillRect(0, 0, 256, 256);
  for (let index = 0; index < 5200; index += 1) {
    const tone = 165 + Math.random() * 90;
    ctx.fillStyle = `rgba(${tone},${tone},${tone},0.35)`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  for (let index = 0; index < 46; index += 1) {
    ctx.fillStyle = "rgba(95,95,95,0.4)";
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 0.6 + Math.random() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function concreteBody(size, { dark, xray }) {
  const geometry = new THREE.BoxGeometry(size.x, size.y, size.z);
  // UV em metros, para a textura não esticar nas faces longas.
  const uv = geometry.attributes.uv;
  const faces = [[size.z, size.y], [size.z, size.y], [size.x, size.z], [size.x, size.z], [size.x, size.y], [size.x, size.y]];
  for (let index = 0; index < uv.count; index += 1) {
    const [u, w] = faces[Math.floor(index / 4)];
    uv.setXY(index, uv.getX(index) * u, uv.getY(index) * w);
  }

  const body = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      map: concreteTexture(),
      color: dark ? 0xa6a6ab : 0xd2d2d6,
      roughness: 0.88,
      transparent: xray,
      opacity: xray ? 0.16 : 1,
      depthWrite: !xray,
    }),
  );
  body.castShadow = true;
  body.receiveShadow = !xray;

  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geometry),
    new THREE.LineBasicMaterial({ color: dark ? 0xffffff : 0x101014, transparent: true, opacity: xray ? 0.6 : 0.3 }),
  );
  return [body, edges];
}

/** Em corte: parte do concreto é retirada e deixa a armadura à vista. */
function cutBody(kind, size, options) {
  const axis = { pilar: "y", viga: "z", laje: "x" }[kind];
  const length = size[axis] * 0.56;
  const parts = concreteBody({ ...size, [axis]: length }, options);
  parts.forEach((part) => {
    part.position[axis] = (length - size[axis]) / 2;
  });
  return parts;
}

/** Separa barras principais e estribos, que recebem tons diferentes. */
function rebarSegments(kind, size, radius) {
  const smallest = Math.min(size.x, size.y, size.z);
  const cover = Math.min(0.03, smallest * 0.2);
  const bar = Math.min(Math.max(0.008, radius * 0.006), smallest * 0.07);
  const x = size.x / 2 - cover - bar;
  const y = size.y / 2 - cover - bar;
  const z = size.z / 2 - cover - bar;

  if (kind === "laje") {
    return {
      main: spread(z * 2, 0.2, 36).map((at) => [v(-x, -y, at), v(x, -y, at), bar]),
      ties: spread(x * 2, 0.2, 36).map((at) => [v(at, -y + bar * 2, -z), v(at, -y + bar * 2, z), bar]),
    };
  }

  const stirrup = bar * 0.6;
  const loop = (corners) => corners.map((point, index) => [point, corners[(index + 1) % 4], stirrup]);

  if (kind === "viga") {
    const bottom = spread(x * 2, 0.07, 6).map((at) => [v(at, -y, -z), v(at, -y, z), bar * 1.25]);
    const top = [-x, x].map((at) => [v(at, y, -z), v(at, y, z), bar]);
    const loops = spread(z * 2, 0.18, 70).flatMap((at) => loop([v(-x, -y, at), v(x, -y, at), v(x, y, at), v(-x, y, at)]));
    return { main: [...bottom, ...top], ties: loops };
  }

  const alongX = spread(x * 2, 0.2, 6);
  const alongZ = spread(z * 2, 0.2, 6);
  const points = [
    ...alongX.flatMap((at) => [[at, -z], [at, z]]),
    ...alongZ.slice(1, -1).flatMap((at) => [[-x, at], [x, at]]),
  ];
  const vertical = points.map(([px, pz]) => [v(px, -y, pz), v(px, y, pz), bar * 1.25]);
  const loops = spread(y * 2, 0.15, 70).flatMap((at) => loop([v(-x, at, -z), v(x, at, -z), v(x, at, z), v(-x, at, z)]));
  return { main: vertical, ties: loops };
}

function loadModel(kind, size, radius, material) {
  const top = size.y / 2 + radius * 0.02;
  const length = radius * (kind === "pilar" ? 0.34 : 0.2);
  const thickness = radius * (kind === "pilar" ? 0.014 : 0.006);
  let tips = [v(0, top, 0)];
  if (kind === "viga") tips = spread(size.z * 0.96, size.z / 8, 9).map((z) => v(0, top, z));
  if (kind === "laje") {
    tips = spread(size.x * 0.84, size.x / 3, 4).flatMap((x) => spread(size.z * 0.84, size.z / 3, 4).map((z) => v(x, top, z)));
  }
  const meshes = arrows(tips, { length, thickness }, material);
  if (kind === "viga") {
    const line = top + length;
    meshes.push(rods([[v(0, line, tips[0].z), v(0, line, tips[tips.length - 1].z), thickness]], material));
  }
  return { meshes, labelAt: v(0, top + length + radius * 0.1, 0) };
}

/** Reações nos apoios: base do pilar, dois apoios da viga, quatro bordas da laje. */
function reactionModel(kind, size, radius, base, material) {
  const length = radius * (kind === "pilar" ? 0.3 : 0.2);
  const x = size.x / 2;
  const z = size.z / 2;
  let tips = [v(0, base, 0)];
  if (kind === "viga") {
    const inset = radius * 0.045;
    tips = [v(0, base, -z + inset), v(0, base, z - inset)];
  }
  if (kind === "laje") tips = [v(-x, base, 0), v(x, base, 0), v(0, base, -z), v(0, base, z)];
  // Na laje o valor é a soma das bordas, então aparece uma única vez.
  const labels = kind === "laje" ? [tips[3]] : tips;
  return {
    meshes: arrows(tips, { upward: true, length, thickness: radius * 0.01 }, material),
    labelsAt: labels.map((tip) => v(tip.x, tip.y - length - radius * 0.08, tip.z)),
  };
}

/** Bloco de base que representa a ligação do pilar com a fundação. */
function columnBase(size, radius, material) {
  const height = radius * 0.08;
  const extra = radius * 0.16;
  const block = new THREE.Mesh(new THREE.BoxGeometry(size.x + extra, height, size.z + extra), material);
  block.position.y = -size.y / 2 - height / 2;
  block.castShadow = block.receiveShadow = true;
  return { meshes: [block], height };
}

/** Apoio fixo e apoio móvel da viga biapoiada. */
function beamSupports(size, radius, material) {
  const side = radius * 0.09;
  const y = -size.y / 2 - side / 2;
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(side * 0.08, side * 0.75, side, 4), material);
  pin.rotation.y = Math.PI / 4;
  pin.position.set(0, y, -size.z / 2 + side * 0.5);
  const roller = new THREE.Mesh(new THREE.CylinderGeometry(side / 2, side / 2, size.x * 1.15, 28), material);
  roller.rotation.z = Math.PI / 2;
  roller.position.set(0, y, size.z / 2 - side * 0.5);
  pin.castShadow = roller.castShadow = true;
  return { meshes: [pin, roller], height: side };
}

/** `mode`: concreto | corte | armadura. Textos de carga e reação vazios escondem as setas. */
export function buildElement(kind, size, { dark, mode, loadText, reactionText, showSizes }) {
  const root = new THREE.Group();
  const radius = Math.hypot(size.x, size.y, size.z) / 2;
  const metal = (color, roughness) => new THREE.MeshStandardMaterial({ color, metalness: 0.85, roughness });
  const steel = metal(dark ? 0xf0f0f4 : 0x3a3a40, 0.3);
  const xray = mode === "armadura";

  root.add(...(mode === "corte" ? cutBody(kind, size, { dark, xray }) : concreteBody(size, { dark, xray })));
  if (mode !== "concreto") {
    const bars = rebarSegments(kind, size, radius);
    root.add(rods(bars.main, steel), rods(bars.ties, metal(dark ? 0x9a9aa2 : 0x77777f, 0.42)));
  }

  let base = -size.y / 2;
  if (kind !== "laje") {
    const support = kind === "viga" ? beamSupports(size, radius, steel) : columnBase(size, radius, steel);
    root.add(...support.meshes);
    base -= support.height;
  }

  if (loadText) {
    const accent = new THREE.MeshStandardMaterial({ color: dark ? 0xff9f1c : 0xb35c00, roughness: 0.5 });
    const load = loadModel(kind, size, radius, accent);
    root.add(...load.meshes, textLabel(loadText, load.labelAt, dark));
  }
  if (reactionText) {
    const tone = new THREE.MeshStandardMaterial({ color: dark ? 0xffffff : 0x141417, roughness: 0.5 });
    const reaction = reactionModel(kind, size, radius, base, tone);
    root.add(...reaction.meshes, ...reaction.labelsAt.map((at) => textLabel(reactionText, at, dark)));
  }

  if (showSizes) {
    const gap = radius * (kind === "pilar" ? 0.36 : 0.16);
    root.add(
      textLabel(sizeText(size.x), v(0, -size.y / 2, size.z / 2 + gap), dark),
      textLabel(sizeText(size.z), v(size.x / 2 + gap, -size.y / 2, 0), dark),
      textLabel(sizeText(size.y), v(size.x / 2 + gap, size.y * 0.12, size.z / 2 + gap * 0.4), dark),
    );
  }

  // Viga e laje são baixas: cabem com menos folga que o pilar com setas em cima e embaixo.
  const margin = kind !== "pilar" ? 1.14 : loadText || reactionText ? 1.5 : 1.14;
  return { root, radius: radius * margin, floor: kind === "laje" ? base - radius * 0.16 : base };
}