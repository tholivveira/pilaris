import GlassCard from "@/components/glass/GlassCard";
import MemberTable from "@/components/laboratorio/estrutura/MemberTable";
import Notice from "@/components/laboratorio/Notice";
import ReportButton from "@/components/laboratorio/ReportButton";
import ResultGrid from "@/components/laboratorio/ResultGrid";
import { fmt } from "@/lib/calculos";
import { MATERIALS, sectionLabel } from "@/lib/frame/materials";

const HYPOTHESES =
  "Pórtico plano, material elástico linear, seção constante, ligações rígidas e pequenas deformações. Cargas majoradas por 1,4 na verificação. No concreto só a compressão é comparada com a resistência; a tração exige armadura, que não é dimensionada aqui. A flambagem usa comprimento igual ao da barra. Cortante, fissuração e efeitos de segunda ordem não são verificados.";

function verdict({ critical, members }, names) {
  const name = names.get(critical.id);
  const percent = fmt(critical.util * 100, 0);
  if (critical.util > 1) {
    const cause = critical.buckling > critical.strength ? "por flambagem" : "por tensão";
    return { tone: "warn", text: `${name} passa do limite ${cause}: usa ${percent}% da capacidade. Aumente a seção, reduza a carga ou aproxime os apoios.` };
  }
  const cracked = members.filter((item) => item.cracks).map((item) => names.get(item.id));
  const base = `A barra mais solicitada é ${name}, com ${percent}% da capacidade.`;
  return {
    tone: "info",
    text: cracked.length
      ? `${base} O concreto fissura por tração em ${cracked.join(", ")}: ali a armadura é indispensável.`
      : base,
  };
}

export default function EditorResults({ model, result, names, selected, onSelect }) {
  const { members, reactions, critical, maxDisp } = result;
  const note = verdict(result, names);
  const max = (key) => Math.max(...members.map((item) => Math.abs(item[key])));
  const vertical = reactions.reduce((total, item) => total + item.ry, 0);
  const byId = new Map(model.members.map((member) => [member.id, member]));

  const items = [
    { label: "Maior uso", value: fmt(critical.util * 100, 0), unit: "%" },
    { label: "Tensão máx.", value: fmt(max("maxStress"), 2), unit: "MPa" },
    { label: "Deslocamento", value: fmt(maxDisp * 1000, 1), unit: "mm" },
    { label: "Momento máx.", value: fmt(max("maxM"), 1), unit: "kN·m" },
    { label: "Cortante máx.", value: fmt(max("maxV"), 1), unit: "kN" },
    { label: "Carga total", value: fmt(vertical, 1), unit: "kN" },
  ];
  const blocks = [
    { heading: "Resumo", rows: items.map(({ label, value, unit }) => [label, `${value} ${unit}`]) },
    {
      heading: "Barras",
      rows: members.map((item) => {
        const member = byId.get(item.id);
        return [
          `${names.get(item.id)} - ${MATERIALS[member.material].short} ${sectionLabel(member)}`,
          `L ${fmt(item.L, 2)} m | M ${fmt(item.maxM, 1)} kN·m | N ${fmt(item.maxN, 1)} kN | uso ${fmt(item.util * 100, 0)}%`,
        ];
      }),
    },
    {
      heading: "Reações",
      rows: reactions.map((item) => [
        `Apoio em x ${fmt(item.x, 1)} m, y ${fmt(item.y, 1)} m`,
        `V ${fmt(item.ry, 1)} kN | H ${fmt(item.rx, 1)} kN | M ${fmt(item.m, 1)} kN·m`,
      ]),
    },
    { heading: "Hipóteses", text: HYPOTHESES },
  ];

  return (
    <GlassCard radius="lg" className="space-y-4 p-5">
      <h2 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Resultados</h2>
      <ResultGrid items={items} />
      <Notice tone={note.tone}>{note.text}</Notice>
      <MemberTable model={model} members={members} names={names} selected={selected} onSelect={onSelect} />
      <p className="text-[12px] leading-relaxed text-ink-muted">{HYPOTHESES}</p>
      <ReportButton
        title="Editor de estruturas"
        subtitle={`${members.length} barras e ${reactions.length} apoios`}
        blocks={blocks}
        note="Relatório de estudo: os valores não substituem o projeto assinado por engenheiro responsável."
        filename="pilaris-estrutura"
      />
    </GlassCard>
  );
}