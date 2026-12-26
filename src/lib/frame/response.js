// Resposta da estrutura quando as cargas aplicadas crescem juntas. O peso próprio não muda.
// O cálculo é linear: bastam duas análises, sem carga (0%) e com a carga do projeto (100%).
import { SAFETY } from "./materials.js";
import { analyze } from "./static.js";

const scaleLoads = (model, factor) => ({
  ...model,
  members: model.members.map((member) => ({ ...member, q: member.q * factor })),
  nodes: model.nodes.map((node) => ({ ...node, fx: node.fx * factor, fy: node.fy * factor })),
});

const mix = (from, to, factor) => from + (to - from) * factor;
/** MPa para deformação específica em milionésimos. */
export const microstrain = (stress, props) => ((stress * 1000) / props.E) * 1e6;
const eulerLoad = ({ props, L }) => (Math.PI ** 2 * props.E * props.I) / L ** 2;

function stateAt(zero, full, factor) {
  const { props } = full;
  let tension = 0;
  let compression = 0;
  let displacement = 0;
  let axial = 0;
  full.samples.forEach((sample, k) => {
    const start = zero.samples[k];
    const top = mix(start.top, sample.top, factor);
    const bottom = mix(start.bottom, sample.bottom, factor);
    tension = Math.max(tension, top, bottom);
    compression = Math.max(compression, -top, -bottom);
    axial = Math.max(axial, -mix(start.N, sample.N, factor));
    displacement = Math.max(displacement, Math.hypot(mix(start.dx, sample.dx, factor), mix(start.dy, sample.dy, factor)));
  });
  const demand = props.crack ? compression : Math.max(tension, compression);
  return {
    factor,
    tension,
    compression,
    tensionStrain: microstrain(tension, props),
    compressionStrain: microstrain(compression, props),
    displacement: displacement * 1000,
    util: Math.max((SAFETY * demand) / props.limit, (SAFETY * axial) / eulerLoad(full)),
  };
}

/** Menor fator de carga que leva algum ponto da barra a 100% de uso, com o motivo. */
function limitOf(zero, full) {
  const { props } = full;
  const signs = props.crack ? [-1] : [-1, 1];
  const found = [];
  const add = (from, to, reason) => {
    if (from >= 1) found.push({ factor: 0, reason });
    else if (to > from) found.push({ factor: (1 - from) / (to - from), reason });
  };
  full.samples.forEach((sample, k) => {
    const start = zero.samples[k];
    signs.forEach((sign) =>
      ["top", "bottom"].forEach((side) =>
        add((SAFETY * sign * start[side]) / props.limit, (SAFETY * sign * sample[side]) / props.limit, "tensão"),
      ),
    );
    add((-SAFETY * start.N) / eulerLoad(full), (-SAFETY * sample.N) / eulerLoad(full), "flambagem");
  });
  return found.reduce((best, item) => (best && best.factor <= item.factor ? best : item), null);
}

export function loadResponse(model) {
  const full = analyze(model);
  const zero = analyze(scaleLoads(model, 0));
  if (!full.ok || !zero.ok) return null;
  const members = full.members.map((item, k) => ({
    id: item.id,
    props: item.props,
    limit: limitOf(zero.members[k], item),
    at: (factor) => stateAt(zero.members[k], item, factor),
  }));
  return {
    applied: model.members.some((member) => member.q) || model.nodes.some((node) => node.fx || node.fy),
    members,
    /** Barra que chega primeiro ao limite. */
    first: members.reduce((best, item) => ((item.limit?.factor ?? Infinity) < (best.limit?.factor ?? Infinity) ? item : best)),
  };
}

/** Fim do eixo de carga: passa do limite, entre 200% e 1000%. */
export const axisEnd = (limit) => (limit ? Math.min(10, Math.max(2, Math.ceil(limit.factor * 2.4) / 2)) : 2);

export const curve = (member, end, steps = 40) => Array.from({ length: steps + 1 }, (_, k) => member.at((end * k) / steps));