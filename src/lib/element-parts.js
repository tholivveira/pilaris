import * as THREE from "three";

const UP = new THREE.Vector3(0, 1, 0);
const LABEL_FONT = '600 42px "JetBrains Mono", monospace';

export const v = (x, y, z) => new THREE.Vector3(x, y, z);

/** Posições de -span/2 a +span/2 com espaçamento aproximado e quantidade limitada. */
export function spread(span, spacing, max) {
  const count = Math.max(2, Math.min(max, Math.round(span / spacing) + 1));
  return Array.from({ length: count }, (_, index) => -span / 2 + (span * index) / (count - 1));
}

/** Uma única malha instanciada para todas as barras [início, fim, raio]. */
export function rods(segments, material) {
  const mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 16), material, segments.length);
  const matrix = new THREE.Matrix4();
  segments.forEach(([from, to, radius], index) => {
    const direction = to.clone().sub(from);
    const length = direction.length();
    const rotation = new THREE.Quaternion().setFromUnitVectors(UP, direction.normalize());
    matrix.compose(from.clone().add(to).multiplyScalar(0.5), rotation, v(radius, length, radius));
    mesh.setMatrixAt(index, matrix);
  });
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/**
 * Setas com a ponta em cada posição. `dir` é o sentido da força (padrão: para baixo; `upward`: para cima).
 * `lengths` traz fatores de comprimento por seta, para cargas variáveis.
 */
export function arrows(tips, { upward = false, dir, lengths, length, thickness }, material) {
  const direction = dir ?? v(0, upward ? 1 : -1, 0);
  const head = length * 0.32;
  const at = (tip, offset) => tip.clone().addScaledVector(direction, -offset);
  const shafts = tips.map((tip, index) => [at(tip, head * 0.9), at(tip, length * (lengths?.[index] ?? 1)), thickness]);

  const cones = new THREE.InstancedMesh(new THREE.ConeGeometry(head * 0.36, head, 20), material, tips.length);
  const matrix = new THREE.Matrix4();
  const rotation = new THREE.Quaternion().setFromUnitVectors(UP, direction);
  tips.forEach((tip, index) => {
    matrix.compose(at(tip, head / 2), rotation, v(1, 1, 1));
    cones.setMatrixAt(index, matrix);
  });
  return [rods(shafts, material), cones];
}

/** Etiqueta com tamanho constante na tela, legível em qualquer zoom. */
export function textLabel(text, position, dark) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  ctx.font = LABEL_FONT;
  const width = Math.ceil(ctx.measureText(text).width) + 72;
  canvas.width = width;
  canvas.height = 96;
  ctx.fillStyle = dark ? "#0b0b0d" : "#ffffff";
  ctx.strokeStyle = dark ? "#6a6a70" : "#b4b4ba";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(4, 10, width - 8, 76, 38);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = dark ? "#ffffff" : "#0a0a0c";
  // Redimensionar o canvas zera o contexto: a fonte precisa ser definida de novo.
  ctx.font = LABEL_FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, 50);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, toneMapped: false, sizeAttenuation: false }),
  );
  sprite.position.copy(position);
  const height = 0.036;
  sprite.scale.set((height * width) / 96, height, 1);
  sprite.renderOrder = 5;
  return sprite;
}