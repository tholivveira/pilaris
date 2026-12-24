import * as THREE from "three";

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

/** Bloco com UV em metros, para a textura não esticar nas faces longas. */
export function blockGeometry(x, y, z) {
  const geometry = new THREE.BoxGeometry(x, y, z);
  const uv = geometry.attributes.uv;
  const faces = [[z, y], [z, y], [x, z], [x, z], [x, y], [x, y]];
  for (let index = 0; index < uv.count; index += 1) {
    const [u, w] = faces[Math.floor(index / 4)];
    uv.setXY(index, uv.getX(index) * u, uv.getY(index) * w);
  }
  return geometry;
}

/** Volume de concreto com arestas; `xray` deixa a armadura visível. */
export function concreteSolid(geometry, { dark, xray }) {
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