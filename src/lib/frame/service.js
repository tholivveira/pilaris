// Verificações de serviço e esbeltez usadas no memorial.

/** Flecha da barra, medida entre os nós dela. Em balanço, a partir do lado preso e com o dobro do vão. */
export function deflection(model, item, member) {
  const { samples, L } = item;
  const first = samples[0];
  const last = samples.at(-1);
  const c = (last.x - first.x) / L;
  const s = (last.y - first.y) / L;
  const across = (point) => c * point.dy - s * point.dx;
  const isFree = (id) =>
    !model.nodes.find((node) => node.id === id).support && model.members.filter((bar) => bar.a === id || bar.b === id).length === 1;
  const freeA = isFree(member.a);
  const freeB = isFree(member.b);
  const cantilever = freeA !== freeB;
  const base = (point) => {
    if (cantilever) return across(freeB ? first : last);
    return across(first) + ((across(last) - across(first)) * point.pos) / L;
  };
  return {
    cantilever,
    value: Math.max(...samples.map((point) => Math.abs(across(point) - base(point)))),
    limit: ((cantilever ? 2 : 1) * L) / 250,
  };
}

const SLENDERNESS_LIMIT = { concreto: 200, aco: 200, madeira: 140 };

/** Índice de esbeltez no plano do pórtico, com comprimento de flambagem igual ao da barra. */
export const slenderness = (item, member) => ({
  value: item.L / Math.sqrt(item.props.I / item.props.A),
  limit: SLENDERNESS_LIMIT[member.material],
});