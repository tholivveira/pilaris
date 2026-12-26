// Seções do memorial: equilíbrio, serviço, esbeltez e resposta à carga.
import { fmt } from "../calculos.js";
import { loadFigure } from "../pdf/load-figure.js";
import { SAFETY } from "./materials.js";
import { axisEnd, curve } from "./response.js";
import { deflection, slenderness } from "./service.js";

const verdict = (ok) => (ok ? "Atende" : "Não atende");

/** Soma das cargas contra a soma das reações: confere a solução do sistema. */
export function equilibriumRows(model, members, reactions) {
  const byId = new Map(model.members.map((member) => [member.id, member]));
  const total = (list, value) => list.reduce((sum, item) => sum + value(item), 0);
  const down =
    total(members, (item) => (byId.get(item.id).q + (model.selfWeight ? item.props.weight : 0)) * item.L) +
    total(model.nodes, (node) => node.fy);
  const side = total(model.nodes, (node) => node.fx);
  const up = total(reactions, (item) => item.ry);
  const back = total(reactions, (item) => item.rx);
  const row = (applied, reaction, residue) =>
    `${fmt(applied, 2)} kN aplicados, ${fmt(reaction, 2)} kN de reação, resíduo ${fmt(Math.abs(residue), 2)} kN`;
  return [
    ["Equilíbrio vertical", row(down, up, down - up)],
    ["Equilíbrio horizontal", row(side, back, side + back)],
  ];
}

export function serviceChecks(model, beams, columns, names) {
  const byId = new Map(model.members.map((member) => [member.id, member]));
  const flex = beams.map((item) => ({ item, ...deflection(model, item, byId.get(item.id)) }));
  const slender = columns.map((item) => ({ item, ...slenderness(item, byId.get(item.id)) }));
  const blocks = [];
  if (flex.length) {
    blocks.push({
      numbered: true,
      heading: "Flecha das vigas",
      text: "Flecha elástica com todas as cargas, medida entre os nós de cada barra e comparada com o vão dividido por 250 (em balanço, com o dobro do vão). Não inclui fissuração nem fluência, que aumentam a flecha do concreto. Uma viga dividida por nós intermediários é avaliada trecho a trecho.",
      table: {
        head: ["Barra", "Vão (m)", "Condição", "Flecha (mm)", "Limite (mm)", "Uso (%)", "Situação"],
        align: ["left", "right", "left", "right", "right", "right", "left"],
        rows: flex.map(({ item, value, limit, cantilever }) => [
          names.get(item.id), fmt(item.L, 2), cantilever ? "Balanço" : "Entre nós", fmt(value * 1000, 2), fmt(limit * 1000, 1),
          fmt((value / limit) * 100, 0), verdict(value <= limit),
        ]),
      },
    });
  }
  if (slender.length) {
    blocks.push({
      numbered: true,
      heading: "Esbeltez dos pilares",
      text: "Comprimento da barra dividido pelo raio de giração, no plano do pórtico. A direção perpendicular ao desenho precisa de verificação própria.",
      table: {
        head: ["Pilar", "Comprimento (m)", "Raio de giração (cm)", "Esbeltez", "Limite", "Situação"],
        align: ["left", "right", "right", "right", "right", "left"],
        rows: slender.map(({ item, value, limit }) => [
          names.get(item.id), fmt(item.L, 2), fmt((item.L / value) * 100, 2), fmt(value, 1), fmt(limit, 0), verdict(value <= limit),
        ]),
      },
    });
  }
  return { blocks, ok: [...flex, ...slender].every(({ value, limit }) => value <= limit) };
}

export function responseBlock(response, names) {
  const member = response.first;
  const name = names.get(member.id);
  const end = axisEnd(member.limit);
  return {
    numbered: true,
    heading: `Resposta à carga aplicada: ${name}`,
    figure: {
      ...loadFigure({ points: curve(member, end), end, limit: member.props.limit / SAFETY }),
      caption: `Laranja: tração (e deslocamento). Preto: compressão. Vermelho: resistência dividida por 1,4${member.props.crack ? ", comparada só com a compressão" : ""}. Tracejado cinza: carga do projeto (100%).`,
    },
    table: {
      head: ["Carga (%)", "Tração (MPa)", "Compressão (MPa)", "Def. tração (10^-6)", "Def. compressão (10^-6)", "Desloc. (mm)", "Uso (%)"],
      rows: [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5].map((factor) => {
        const state = member.at(factor);
        return [
          fmt(factor * 100, 0), fmt(state.tension, 2), fmt(state.compression, 2), fmt(state.tensionStrain, 0),
          fmt(state.compressionStrain, 0), fmt(state.displacement, 2), fmt(state.util * 100, 0),
        ];
      }),
    },
    text: `${
      member.limit
        ? `${name} é a primeira barra a chegar ao limite, por ${member.limit.reason}, com ${fmt(member.limit.factor * 100, 0)}% da carga aplicada, já com a majoração de 1,4.`
        : "Aumentar a carga aplicada não leva nenhuma barra ao limite deste modelo."
    } As cargas crescem juntas e o peso próprio fica constante. O cálculo é elástico linear: acima do limite, as curvas são só uma projeção.`,
  };
}