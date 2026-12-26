// Relatório completo do projeto: memorial de cálculo e simulações dinâmicas num só documento.
import { STUDY_NOTE } from "./hypotheses.js";
import { fileSlug, memorialBlocks } from "./memorial.js";
import { dynamicSections } from "./performance.js";
import { numberSections } from "./sections.js";

export async function buildProject(model, simulation) {
  const [conclusion, ...rest] = memorialBlocks(model);
  const hypotheses = rest.pop();
  const dynamic = await dynamicSections(model, simulation);
  const [situation, ...kpis] = conclusion.kpis;
  const attends = situation.value === "Atende" && dynamic.resists;
  const name = model.name?.trim();

  return {
    title: "Projeto estrutural",
    subtitle: name || "Estrutura do editor",
    blocks: numberSections([
      {
        ...conclusion,
        kpis: [{ ...situation, value: attends ? "Atende" : "Não atende" }, ...kpis, ...dynamic.kpis],
        text: `${conclusion.text} ${dynamic.verdict}`,
      },
      ...rest,
      { ...dynamic.comparison, newPage: true },
      ...dynamic.simulations,
      hypotheses,
      dynamic.hypotheses,
    ]),
    note: STUDY_NOTE,
    filename: `pilaris-projeto-${fileSlug(name ?? "")}`,
    meta: "Relatório completo",
  };
}