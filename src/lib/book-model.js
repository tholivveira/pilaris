import * as THREE from "three";
import { coverOf } from "@/lib/book-covers";
import { bookPages } from "@/lib/book-pages";
import { backTexture, boardTexture, coverTexture, edgeTexture, pageTexture, spineTexture } from "@/lib/book-textures";

const W = 1.5;
const H = 2.2;
const BOARD = 0.03;
const LEAVES = 4;
const LEAF_W = W - 0.06;

const smooth = (value) => {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
};
const approach = (value, target, step) => value + Math.min(step, Math.max(-step, target - value));

export const CLOSED_RADIUS = Math.hypot(W, H) / 2;
export const OPEN_RADIUS = Math.hypot(W * 2, H) / 2;
export const CLOSED_HALF = { x: W / 2 + BOARD, y: H / 2, z: 0.23 };
export const OPEN_HALF = { x: W + BOARD, y: H / 2, z: 0.35 };
export const BOOK_FLOOR = -H / 2;

/** Curva a folha enquanto ela vira. */
function bend(geometry, amount) {
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i += 1) {
    position.setZ(i, amount * Math.sin((Math.PI * position.getX(i)) / LEAF_W));
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
}

/** Livro com capa articulada e folhas que viram uma a uma. */
export function buildBook(book, anisotropy) {
  const cover = coverOf(book.cover_style);
  const depth = Math.min(0.46, Math.max(0.16, (book.pages || 420) / 1700));
  const root = new THREE.Group();

  // A própria arte da capa serve de relevo: título e filetes ficam levemente gravados.
  const skin = (map, relief = 0) => {
    map.anisotropy = anisotropy;
    return new THREE.MeshPhysicalMaterial({
      map,
      roughness: 0.5,
      clearcoat: 0.4,
      clearcoatRoughness: 0.35,
      ...(relief ? { bumpMap: map, bumpScale: relief } : {}),
    });
  };
  const paper = (map, side = THREE.FrontSide) => {
    if (map) map.anisotropy = anisotropy;
    return new THREE.MeshStandardMaterial({ map: map ?? null, color: map ? 0xffffff : 0xf8f5ee, roughness: 0.95, side });
  };
  const mesh = (geometry, material, parent = root) => {
    const item = new THREE.Mesh(geometry, material);
    item.castShadow = item.receiveShadow = true;
    parent.add(item);
    return item;
  };

  const pages = bookPages(book).map((page, index) => pageTexture(page, index + 1));
  const cloth = skin(boardTexture(cover));
  const blank = paper();

  // Contracapa e lombada
  mesh(new THREE.BoxGeometry(W, H, BOARD), [
    cloth, cloth, cloth, cloth, blank, skin(backTexture(book, cover), 1.5),
  ]).position.z = -depth / 2 + BOARD / 2;
  mesh(new THREE.BoxGeometry(BOARD, H, depth), [
    cloth, skin(spineTexture(book, cover, depth / H), 1.5), cloth, cloth, cloth, cloth,
  ]).position.x = -W / 2 - BOARD / 2;

  // Miolo
  const blockDepth = depth - BOARD * 2 - 0.016;
  const blockZ = -depth / 2 + BOARD + blockDepth / 2;
  const side = paper(edgeTexture(true));
  const top = paper(edgeTexture(false));
  mesh(new THREE.BoxGeometry(W - 0.05, H - 0.08, blockDepth), [side, side, top, top, paper(pages[LEAVES * 2]), blank])
    .position.set(-0.025, 0, blockZ);

  // Cabeceado nas duas pontas da lombada e fita marcadora
  const thread = new THREE.MeshStandardMaterial({ color: 0xc8741a, roughness: 0.7 });
  [1, -1].forEach((end) => {
    mesh(new THREE.BoxGeometry(0.05, 0.025, blockDepth), thread).position.set(-W / 2 + 0.025, end * (H / 2 - 0.03), blockZ);
  });
  mesh(new THREE.BoxGeometry(0.05, H - 0.03, 0.002), thread).position.set(-W / 2 + 0.09, 0.012, depth / 2 - BOARD - 0.0145);

  // Capa articulada na lombada
  const hinge = new THREE.Group();
  hinge.position.set(-W / 2, 0, depth / 2 - BOARD / 2);
  root.add(hinge);
  mesh(new THREE.BoxGeometry(W, H, BOARD), [cloth, cloth, cloth, cloth, skin(coverTexture(book, cover), 1.5), blank], hinge)
    .position.x = W / 2;

  const leaves = Array.from({ length: LEAVES }, (_, index) => {
    const pivot = new THREE.Group();
    pivot.position.set(-W / 2, 0, depth / 2 - BOARD - 0.002 - index * 0.003);
    root.add(pivot);
    const geometry = new THREE.PlaneGeometry(LEAF_W, H - 0.09, 20, 1).translate(LEAF_W / 2, 0, 0);
    // O verso usa a mesma folha, com a imagem espelhada para ler na direção certa.
    const reverse = pages[index * 2 + 1];
    reverse.wrapS = THREE.RepeatWrapping;
    reverse.repeat.x = -1;
    [paper(pages[index * 2]), paper(reverse, THREE.BackSide)].forEach((material) => {
      mesh(geometry, material, pivot).castShadow = false;
    });
    return { pivot, geometry, turn: 0 };
  });

  let opened = 0;
  /** Avança a animação até a capa e as folhas chegarem à posição pedida. */
  const update = (dt, { open, spread }, instant) => {
    const step = instant ? 1 : dt / 1.1;
    const turned = open && (instant || opened > 0.35) ? spread : 0;
    leaves.forEach((leaf, index) => {
      const next = approach(leaf.turn, index < turned ? 1 : 0, step);
      if (next === leaf.turn) return;
      leaf.turn = next;
      const angle = smooth(next);
      leaf.pivot.rotation.y = -(2.88 - index * 0.05) * angle;
      bend(leaf.geometry, 0.22 * Math.sin(Math.PI * angle));
    });
    opened = approach(opened, open || leaves.some((leaf) => leaf.turn > 0.5) ? 1 : 0, step);
    hinge.rotation.y = -2.95 * smooth(opened);
    root.position.x = (W / 2) * smooth(opened);
  };

  return { root, update };
}