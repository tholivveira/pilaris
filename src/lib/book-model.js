import * as THREE from "three";
import { coverOf } from "@/lib/book-covers";
import { backTexture, boardTexture, coverTexture, edgeTexture, pageTexture, spineTexture } from "@/lib/book-textures";

const W = 1.5;
const H = 2.2;
const BOARD = 0.03;
const LEAVES = 4;

const smooth = (value) => {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
};

export const CLOSED_RADIUS = Math.hypot(W, H) / 2;
export const OPEN_RADIUS = Math.hypot(W * 2, H) / 2;
export const CLOSED_HALF = { x: W / 2 + BOARD, y: H / 2, z: 0.23 };
export const OPEN_HALF = { x: W + BOARD, y: H / 2, z: 0.35 };
export const BOOK_FLOOR = -H / 2;

/** Livro com capa articulada e folhas soltas. `setOpen(0..1)` controla a abertura. */
export function buildBook(book, anisotropy) {
  const cover = coverOf(book.cover_style);
  const depth = Math.min(0.46, Math.max(0.16, (book.pages || 420) / 1700));
  const root = new THREE.Group();

  const skin = (map, roughness = 0.5) => {
    map.anisotropy = anisotropy;
    return new THREE.MeshPhysicalMaterial({ map, roughness, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  };
  const paper = (map) => {
    if (map) map.anisotropy = anisotropy;
    return new THREE.MeshStandardMaterial({ map: map ?? null, color: map ? 0xffffff : 0xf8f5ee, roughness: 0.95 });
  };
  const mesh = (geometry, material, parent = root) => {
    const item = new THREE.Mesh(geometry, material);
    item.castShadow = item.receiveShadow = true;
    parent.add(item);
    return item;
  };

  const cloth = skin(boardTexture(cover));
  const blank = paper();

  // Contracapa e lombada
  mesh(new THREE.BoxGeometry(W, H, BOARD), [
    cloth, cloth, cloth, cloth, blank, skin(backTexture(book, cover)),
  ]).position.z = -depth / 2 + BOARD / 2;
  mesh(new THREE.BoxGeometry(BOARD, H, depth), [
    cloth, skin(spineTexture(book, cover, depth / H)), cloth, cloth, cloth, cloth,
  ]).position.x = -W / 2 - BOARD / 2;

  // Miolo
  const blockDepth = depth - BOARD * 2 - 0.016;
  const side = paper(edgeTexture(true));
  const top = paper(edgeTexture(false));
  const block = mesh(new THREE.BoxGeometry(W - 0.05, H - 0.08, blockDepth), [
    side, side, top, top,
    paper(pageTexture({ heading: "Sobre o livro", paragraphs: [book.summary] })),
    blank,
  ]);
  block.position.set(-0.025, 0, -depth / 2 + BOARD + blockDepth / 2);

  // Capa articulada na lombada
  const hinge = new THREE.Group();
  hinge.position.set(-W / 2, 0, depth / 2 - BOARD / 2);
  root.add(hinge);
  mesh(new THREE.BoxGeometry(W, H, BOARD), [cloth, cloth, cloth, cloth, skin(coverTexture(book, cover)), blank], hinge)
    .position.x = W / 2;

  // Folhas que acompanham a capa; o verso da última traz os tópicos
  const topics = book.topics?.length
    ? paper(pageTexture({ heading: "Tópicos-chave", paragraphs: book.topics, bullets: true }))
    : blank;
  const leafGeometry = new THREE.PlaneGeometry(W - 0.06, H - 0.09);
  const leaves = Array.from({ length: LEAVES }, (_, index) => {
    const pivot = new THREE.Group();
    pivot.position.set(-W / 2, 0, depth / 2 - BOARD - 0.003 - index * 0.003);
    const front = mesh(leafGeometry, blank, pivot);
    const back = mesh(leafGeometry, index === LEAVES - 1 ? topics : blank, pivot);
    front.position.x = back.position.x = (W - 0.06) / 2;
    back.rotation.y = Math.PI;
    front.castShadow = back.castShadow = false;
    root.add(pivot);
    return pivot;
  });

  const setOpen = (progress) => {
    hinge.rotation.y = -2.95 * smooth(progress / 0.7);
    leaves.forEach((leaf, index) => {
      leaf.rotation.y = -(2.88 - index * 0.05) * smooth((progress - 0.08 * (index + 1)) / 0.66);
    });
    root.position.x = (W / 2) * smooth(progress);
  };
  setOpen(0);

  return { root, setOpen };
}