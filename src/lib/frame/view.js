// Conversão entre metros e pixels do desenho.
const PAD = 58;

export function makeView(size, nodes, camera = { zoom: 1, dx: 0, dy: 0 }) {
  if (!size?.width) return null;
  const { width, height } = size;
  const xs = nodes.map((node) => node.x);
  const ys = nodes.map((node) => node.y);
  const x0 = xs.length ? Math.min(...xs) : 0;
  const x1 = xs.length ? Math.max(...xs) : 6;
  const y0 = ys.length ? Math.min(...ys) : 0;
  const y1 = ys.length ? Math.max(...ys) : 3;
  const scale =
    Math.min((width - 2 * PAD) / Math.max(x1 - x0, 4), (height - 2.4 * PAD) / Math.max(y1 - y0, 3)) * camera.zoom;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const left = width / 2 + camera.dx;
  const top = height / 2 + camera.dy;

  return {
    width,
    height,
    scale,
    X: (x) => left + (x - cx) * scale,
    Y: (y) => top - (y - cy) * scale,
    toWorld: (px, py) => ({ x: cx + (px - left) / scale, y: cy - (py - top) / scale }),
  };
}

const distanceToSegment = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
};

/** Nó ou barra sob o toque; os nós têm prioridade. */
export function hitTest(model, view, px, py) {
  const node = model.nodes.find((item) => Math.hypot(view.X(item.x) - px, view.Y(item.y) - py) < 17);
  if (node) return { type: "node", id: node.id };

  const byId = new Map(model.nodes.map((item) => [item.id, item]));
  const member = model.members.find(({ a, b }) => {
    const p = byId.get(a);
    const q = byId.get(b);
    return distanceToSegment(px, py, view.X(p.x), view.Y(p.y), view.X(q.x), view.Y(q.y)) < 16;
  });
  return member ? { type: "member", id: member.id } : null;
}

/** Ampliação da deformada para que o maior deslocamento ocupe `px` pixels. */
export const deformationFactor = (view, maxDisp, px = 26) => (maxDisp > 1e-9 ? px / (view.scale * maxDisp) : 0);