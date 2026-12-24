import * as THREE from "three";
import { blockGeometry } from "@/lib/element-concrete";
import { spread, v } from "@/lib/element-parts";

const CUT = 0.56;
const DOWN = v(0, -1, 0);
const UPWARD = v(0, 1, 0);
const COVER = 0.04;

/** Bloco [centro, dimensões]; `cut` = { axis, limit } remove o que passa do limite. */
function block(center, dims, cut) {
  const from = center.clone();
  const size = { x: dims[0], y: dims[1], z: dims[2] };
  if (cut) {
    const start = center[cut.axis] - size[cut.axis] / 2;
    const end = Math.min(center[cut.axis] + size[cut.axis] / 2, cut.limit);
    if (end <= start) return null;
    size[cut.axis] = end - start;
    from[cut.axis] = (start + end) / 2;
  }
  return [blockGeometry(size.x, size.y, size.z), from];
}

/** Perfil no plano xy extrudado na largura z; em corte, a frente é removida. */
function extrusion(points, width, isCut) {
  const depth = isCut ? width * CUT : width;
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return [[new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), v(0, 0, -width / 2)]];
}

/** Estribos fechados ao longo de um eixo. */
const loops = (positions, corners, radius) =>
  positions.flatMap((at) => {
    const points = corners(at);
    return points.map((point, index) => [point, points[(index + 1) % points.length], radius]);
  });

function sapata({ x: A, y: Y, z: B, h, side }) {
  const base = -Y / 2;
  const top = base + h;
  const cx = A / 2 - COVER;
  const cz = B / 2 - COVER;
  const c = side / 2 - 0.03;
  const mesh = base + 0.05;
  const corners = [[-c, -c], [c, -c], [c, c], [-c, c]];
  return {
    solids: (isCut) => {
      const cut = isCut ? { axis: "z", limit: B * (CUT - 0.5) } : null;
      return [block(v(0, base + h / 2, 0), [A, h, B], cut), block(v(0, (top + Y / 2) / 2, 0), [side, Y - h, side], cut)].filter(Boolean);
    },
    bars: {
      main: [
        ...spread(cz * 2, 0.15, 24).map((z) => [v(-cx, mesh, z), v(cx, mesh, z), 0.007]),
        ...corners.map(([x, z]) => [v(x, mesh + 0.02, z), v(x, Y / 2, z), 0.009]),
      ],
      ties: [
        ...spread(cx * 2, 0.15, 24).map((x) => [v(x, mesh + 0.014, -cz), v(x, mesh + 0.014, cz), 0.007]),
        ...loops(spread(Y - h - 0.1, 0.15, 12).map((y) => y + (top + Y / 2) / 2), (y) => corners.map(([x, z]) => v(x, y, z)), 0.004),
      ],
    },
    load: { tips: [v(0, Y / 2, 0)], dir: DOWN, lengths: [1.6], labelAt: v(0, Y / 2 + A * 0.3, 0) },
    reaction: {
      tips: spread(A * 0.86, A / 4, 5).flatMap((x) => spread(B * 0.86, B / 3, 4).map((z) => v(x, base, z))),
      dir: UPWARD,
      labelAt: v(0, base - A * 0.2, B / 2),
    },
    sizes: [[A, v(0, base, B / 2 + 0.25)], [B, v(A / 2 + 0.25, base, 0)], [h, v(A / 2 + 0.15, base + h, B / 2)]],
  };
}

function portico({ x: X, y: Y, z: b, h, span, height }) {
  const beam = Y / 2 - h / 2;
  const column = height - h / 2;
  const mid = -Y / 2 + column / 2;
  const c = h / 2 - COVER;
  const w = b / 2 - COVER;
  const axes = [-span / 2, span / 2];
  const pairs = [[-c, -w], [c, -w], [c, w], [-c, w]];
  return {
    solids: (isCut) => {
      const cut = isCut ? { axis: "x", limit: X * (CUT - 0.5) } : null;
      return [...axes.map((x) => block(v(x, mid, 0), [h, column, b], cut)), block(v(0, beam, 0), [X, h, b], cut)].filter(Boolean);
    },
    bars: {
      main: [
        ...axes.flatMap((x) => pairs.map(([dx, dz]) => [v(x + dx, -Y / 2, dz), v(x + dx, Y / 2 - COVER, dz), 0.009])),
        ...pairs.map(([dy, dz]) => [v(-X / 2 + COVER, beam + dy, dz), v(X / 2 - COVER, beam + dy, dz), 0.009]),
      ],
      ties: [
        ...axes.flatMap((x) => loops(spread(column - 0.1, 0.18, 40), (y) => pairs.map(([dx, dz]) => v(x + dx, mid + y, dz)), 0.005)),
        ...loops(spread(span - h, 0.18, 60), (x) => pairs.map(([dy, dz]) => v(x, beam + dy, dz)), 0.005),
      ],
    },
    load: { tips: spread(X * 0.94, X / 10, 11).map((x) => v(x, Y / 2, 0)), dir: DOWN, labelAt: v(0, Y / 2 + X * 0.18, 0) },
    reaction: { tips: axes.map((x) => v(x, -Y / 2, 0)), dir: UPWARD, labelAt: v(-span / 2, -Y / 2 - X * 0.17, 0) },
    sizes: [[span, v(0, beam - h, b)], [height, v(X / 2 + 0.4, 0, 0)], [h, v(0, beam, b)]],
  };
}

function escada({ x: X, y: Y, z: W, count, step, rise, drop }) {
  // O lance sobe para a esquerda, deixando os degraus de frente para a vista inicial.
  const at = (x, y) => [X / 2 - x, y - Y / 2 + drop];
  const points = [at(0, -drop)];
  for (let index = 0; index < count; index += 1) {
    points.push(at(index * step, (index + 1) * rise), at((index + 1) * step, (index + 1) * rise));
  }
  points.push(at(X, count * rise - drop));

  const under = (x) => v(at(x, 0)[0], at(0, (x * rise) / step - drop + 0.04)[1], 0);
  const place = (x, z) => under(x).setZ(z);
  const w = W / 2 - COVER;
  const treads = spread(count - 1, Math.max(1, count / 6), 7).map((value) => Math.round(value + (count - 1) / 2));
  return {
    solids: (isCut) => extrusion(points, W, isCut),
    bars: {
      main: spread(w * 2, 0.12, 24).map((z) => [place(0.03, z), place(X - 0.03, z), 0.006]),
      ties: spread(X - 0.1, 0.2, 40).map((x) => [place(x + X / 2, -w).add(v(0, 0.011, 0)), place(x + X / 2, w).add(v(0, 0.011, 0)), 0.004]),
    },
    load: {
      tips: treads.map((index) => v(...at((index + 0.5) * step, (index + 1) * rise), 0)),
      dir: DOWN,
      labelAt: v(0, Y * 0.42, 0),
    },
    reaction: {
      tips: [v(...at(0.03, -drop), 0), v(...at(X - 0.03, count * rise - drop), 0)],
      dir: UPWARD,
      labelAt: v(-X / 2, Y / 2 - drop - X * 0.2, 0),
    },
    sizes: [[X, v(0, -Y / 2, W / 2 + 0.2)], [count * rise, v(-X / 2 - 0.3, 0, W / 2)], [W, v(X / 2 + 0.25, -Y / 2, 0)]],
  };
}

function arrimo({ x: B, y: H, z: W, toe, stem, slab }) {
  const at = (x, y) => [x - B / 2, y - H / 2];
  const back = toe + stem;
  const points = [at(0, 0), at(B, 0), at(B, slab), at(back, slab), at(back, H), at(toe, H), at(toe, slab), at(0, slab)];
  const put = (x, y, z) => v(...at(x, y), z);
  const w = W / 2 - COVER;
  const zs = spread(w * 2, 0.18, 20);
  const inner = back - COVER;
  // O empuxo cresce com a profundidade.
  const depths = [0.12, 0.3, 0.48, 0.66, 0.84];
  return {
    solids: (isCut) => extrusion(points, W, isCut),
    bars: {
      main: [
        ...zs.map((z) => [put(inner, COVER, z), put(inner, H - COVER, z), 0.008]),
        ...zs.map((z) => [put(toe, slab - COVER, z), put(B - COVER, slab - COVER, z), 0.008]),
        ...zs.map((z) => [put(COVER, COVER, z), put(back, COVER, z), 0.008]),
      ],
      ties: [
        ...spread(H - slab - 0.1, 0.22, 30).map((y) => [put(inner - 0.013, y + (H + slab) / 2, -w), put(inner - 0.013, y + (H + slab) / 2, w), 0.005]),
        ...spread(B - 0.1, 0.22, 24).map((x) => [put(x + B / 2, COVER + 0.013, -w), put(x + B / 2, COVER + 0.013, w), 0.005]),
      ],
    },
    load: {
      tips: depths.map((k) => put(back, H - k * (H - slab), 0)),
      dir: v(-1, 0, 0),
      lengths: depths.map((k) => 0.45 + 1.5 * k),
      labelAt: put(B, slab + (H - slab) * 0.45, 0),
    },
    reaction: { tips: spread(B * 0.88, B / 5, 6).map((x) => v(x, -H / 2, 0)), dir: UPWARD, labelAt: put(0, -H * 0.17, 0) },
    sizes: [[B, put(B / 2, 0, W / 2 + 0.3)], [H, put(toe - 0.3, H / 2, W / 2)], [stem, put(toe + stem / 2, H + 0.12, W / 2)]],
  };
}

export const SHAPES = { sapata, portico, escada, arrimo };