import * as THREE from "three";

const UP = new THREE.Vector3(0, 1, 0);
const v = (x, y, z) => new THREE.Vector3(x, y, z);

const sizeText = (meters) =>
  meters < 1
    ? `${(meters * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} cm`
    : `${meters.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m`;

/** Posições de -span/2 a +span/2 com espaçamento aproximado e quantidade limitada. */
function spread(span, spacing, max) {
  const count = Math.max(2, Math.min(max, Math.round(span / spacing) + 1));
  return Array.from({ length: count }, (_, index) => -span / 2 + (span * index) / (count - 1));
}

/** Uma única malha instanciada para todas as barras [início, fim, raio]. */
function rods(segments, material) {
  const mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 10), material, segments.length);
  const matrix = new THREE.Matrix4();
  segments.forEach(([from, to, radius], index) => {
    const direction = to.clone().sub(from);
    const length = direction.length();
    const rotation = new THREE.Quaternion().setFromUnitVectors(UP, direction.normalize());
    matrix.compose(from.clone().add(to).multiplyScalar(0.5), rotation, v(radius, length, radius));
    mesh.setMatrixAt(index, matrix);
  });
  mesh.castShadow = true;
  return mesh;
}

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

function rebarSegments(kind, size, radius) {
  const smallest = Math.min(size.x, size.y, size.z);
  const cover = Math.min(0.03, smallest * 0.2);
  const bar = Math.min(Math.max(0.008, radius * 0.006), smallest * 0.07);
  const x = size.x / 2 - cover - bar;
  const y = size.y / 2 - cover - bar;
  const z = size.z / 2 - cover - bar;

  if (kind === "laje") {
    return [
      ...spread(z * 2, 0.2, 36).map((at) => [v(-x, -y, at), v(x, -y, at), bar]),
      ...spread(x * 2, 0.2, 36).map((at) => [v(at, -y + bar * 2, -z), v(at, -y + bar * 2, z), bar]),
    ];
  }

  const stirrup = bar * 0.6;
  const loop = (corners) => corners.map((point, index) => [point, corners[(index + 1) % 4], stirrup]);

  if (kind === "viga") {
    const bottom = spread(x * 2, 0.07, 6).map((at) => [v(at, -y, -z), v(at, -y, z), bar * 1.25]);
    const top = [-x, x].map((at) => [v(at, y, -z), v(at, y, z), bar]);
    const loops = spread(z * 2, 0.18, 70).flatMap((at) => loop([v(-x, -y, at), v(x, -y, at), v(x, y, at), v(-x, y, at)]));
    return [...bottom, ...top, ...loops];
  }

  const alongX = spread(x * 2, 0.2, 6);
  const alongZ = spread(z * 2, 0.2, 6);
  const points = [
    ...alongX.flatMap((at) => [[at, -z], [at, z]]),
    ...alongZ.slice(1, -1).flatMap((at) => [[-x, at], [x, at]]),
  ];
  const vertical = points.map(([px, pz]) => [v(px, -y, pz), v(px, y, pz), bar * 1.25]);
  const loops = spread(y * 2, 0.15, 70).flatMap((at) => loop([v(-x, at, -z), v(x, at, -z), v(x, at, z), v(-x, at, z)]));
  return [...vertical, ...loops];
}

function loadArrows(kind, size, radius, material) {
  const top = size.y / 2 + radius * 0.02;
  const scale = kind === "pilar" ? 0.34 : 0.2;
  const length = radius * scale;
  const head = length * 0.32;
  let points = [[0, 0]];
  if (kind === "viga") points = spread(size.z * 0.96, size.z / 8, 9).map((z) => [0, z]);
  if (kind === "laje") {
    points = spread(size.x * 0.84, size.x / 3, 4).flatMap((x) => spread(size.z * 0.84, size.z / 3, 4).map((z) => [x, z]));
  }

  const thickness = radius * (kind === "pilar" ? 0.014 : 0.006);
  const shafts = points.map(([x, z]) => [v(x, top + head * 0.9, z), v(x, top + length, z), thickness]);
  if (kind === "viga") {
    shafts.push([v(0, top + length, points[0][1]), v(0, top + length, points[points.length - 1][1]), thickness]);
  }

  const cones = new THREE.InstancedMesh(new THREE.ConeGeometry(head * 0.36, head, 16), material, points.length);
  const matrix = new THREE.Matrix4();
  const flip = new THREE.Quaternion().setFromAxisAngle(v(1, 0, 0), Math.PI);
  points.forEach(([x, z], index) => {
    matrix.compose(v(x, top + head / 2, z), flip, v(1, 1, 1));
    cones.setMatrixAt(index, matrix);
  });
  return [rods(shafts, material), cones];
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

function dimensionLabel(text, position, radius, dark) {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = dark ? "rgba(8,8,10,0.82)" : "rgba(255,255,255,0.92)";
  ctx.strokeStyle = dark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.3)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(4, 10, 312, 76, 38);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = dark ? "#ffffff" : "#0a0a0c";
  ctx.font = '600 42px "JetBrains Mono", monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 160, 50, 280);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, toneMapped: false }),
  );
  sprite.position.copy(position);
  sprite.scale.set(radius * 0.5, radius * 0.15, 1);
  sprite.renderOrder = 5;
  return sprite;
}

export function buildElement(kind, size, { dark, xray, loaded }) {
  const root = new THREE.Group();
  const radius = Math.hypot(size.x, size.y, size.z) / 2;
  const steel = new THREE.MeshStandardMaterial({ color: dark ? 0xe2e2e6 : 0x4c4c52, metalness: 0.85, roughness: 0.32 });
  const accent = new THREE.MeshStandardMaterial({ color: dark ? 0xff9f1c : 0xb35c00, roughness: 0.5 });

  root.add(...concreteBody(size, { dark, xray }));
  if (xray) root.add(rods(rebarSegments(kind, size, radius), steel));
  if (loaded) root.add(...loadArrows(kind, size, radius, accent));

  let floor = -size.y / 2;
  if (kind === "viga") {
    const supports = beamSupports(size, radius, steel);
    root.add(...supports.meshes);
    floor -= supports.height;
  } else if (kind === "laje") {
    floor -= radius * 0.16;
  }

  const gap = radius * 0.16;
  root.add(
    dimensionLabel(sizeText(size.x), v(0, -size.y / 2, size.z / 2 + gap), radius, dark),
    dimensionLabel(sizeText(size.z), v(size.x / 2 + gap, -size.y / 2, 0), radius, dark),
    dimensionLabel(sizeText(size.y), v(size.x / 2 + gap, size.y * 0.12, size.z / 2 + gap * 0.4), radius, dark),
  );

  return { root, radius: radius * (kind === "pilar" && loaded ? 1.42 : 1.12), floor };
}