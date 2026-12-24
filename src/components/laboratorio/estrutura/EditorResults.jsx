import GlassCard from "@/components/glass/GlassCard";
import MemberTable from "@/components/laboratorio/estrutura/MemberTable";
import Notice from "@/components/laboratorio/Notice";
import ResultGrid from "@/components/laboratorio/ResultGrid";
import { fmt } from "@/lib/calculos";
import { STATIC_HYPOTHESES } from "@/lib/frame/hypotheses";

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

  const items = [
    { label: "Maior uso", value: fmt(critical.util * 100, 0), unit: "%" },
    { label: "Tensão máx.", value: fmt(max("maxStress"), 2), unit: "MPa" },
    { label: "Deslocamento", value: fmt(maxDisp * 1000, 1), unit: "mm" },
    { label: "Momento máx.", value: fmt(max("maxM"), 1), unit: "kN·m" },
    { label: "Cortante máx.", value: fmt(max("maxV"), 1), unit: "kN" },
    { label: "Carga total", value: fmt(vertical, 1), unit: "kN" },
  ];

  return (
    <GlassCard radius="lg" className="space-y-4 p-5">
      <h2 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Resultados</h2>
      <ResultGrid items={items} />
      <Notice tone={note.tone}>{note.text}</Notice>
      <MemberTable model={model} members={members} names={names} selected={selected} onSelect={onSelect} />
      <p className="text-[12px] leading-relaxed text-ink-muted">{STATIC_HYPOTHESES}</p>
    </GlassCard>
  );
}