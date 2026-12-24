import { Trash2 } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import ParamSlider from "@/components/laboratorio/ParamSlider";
import Segmented from "@/components/laboratorio/Segmented";
import { MATERIALS, PROFILES } from "@/lib/frame/materials";

const MATERIAL_OPTIONS = Object.entries(MATERIALS).map(([id, item]) => ({ id, label: item.short }));
const PROFILE_OPTIONS = Object.keys(PROFILES).map((id) => ({ id, label: id }));
const SUPPORTS = [
  { id: "none", label: "Livre" },
  { id: "fixed", label: "Engaste" },
  { id: "pinned", label: "Fixo" },
  { id: "roller", label: "Móvel" },
];

function MemberFields({ member, vertical, onPatch }) {
  return (
    <>
      <Segmented options={MATERIAL_OPTIONS} value={member.material} onChange={(material) => onPatch({ material })} />
      {member.material === "aco" ? (
        <Segmented options={PROFILE_OPTIONS} value={member.profile} onChange={(profile) => onPatch({ profile })} />
      ) : (
        <>
          <ParamSlider label="Largura" unit="cm" min={12} max={60} value={member.bw} onChange={(bw) => onPatch({ bw })} />
          <ParamSlider label="Altura da seção" unit="cm" min={12} max={120} value={member.h} onChange={(h) => onPatch({ h })} />
        </>
      )}
      {vertical ? null : (
        <ParamSlider label="Carga distribuída" unit="kN/m" min={0} max={100} step={0.5} value={member.q} onChange={(q) => onPatch({ q })} />
      )}
    </>
  );
}

function NodeFields({ node, onPatch }) {
  return (
    <>
      <Segmented
        options={SUPPORTS}
        value={node.support ?? "none"}
        onChange={(support) => onPatch({ support: support === "none" ? null : support })}
      />
      <ParamSlider label="Força para baixo" unit="kN" min={-300} max={300} value={node.fy} onChange={(fy) => onPatch({ fy })} />
      <ParamSlider label="Força para a direita" unit="kN" min={-300} max={300} value={node.fx} onChange={(fx) => onPatch({ fx })} />
    </>
  );
}

/** Propriedades do nó ou da barra em edição. */
export default function Inspector({ model, names, selected, onPatch, onRemove }) {
  const node = selected?.type === "node" ? model.nodes.find((item) => item.id === selected.id) : null;
  const member = selected?.type === "member" ? model.members.find((item) => item.id === selected.id) : null;

  if (!node && !member) {
    return (
      <div className="flex h-full min-h-[180px] flex-col justify-center text-center">
        <p className="font-heading text-[15px] font-bold text-ink">Nada selecionado</p>
        <p className="mx-auto mt-1.5 max-w-[34ch] text-[12.5px] leading-relaxed text-ink-muted">
          Toque em uma barra para mudar material, seção e carga, ou em um nó para mudar apoio e forças.
        </p>
      </div>
    );
  }

  const name = member ? names.get(member.id) : null;
  return (
    <div className="space-y-4" key={selected.id}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">
          {member ? `${name.startsWith("P") ? "Pilar" : "Viga"} ${name}` : "Nó"}
        </h2>
        <GlassButton
          variant="glass"
          size="icon"
          onClick={onRemove}
          aria-label={member ? "Excluir barra" : "Excluir nó e as barras ligadas a ele"}
          title={member ? "Excluir barra" : "Excluir nó e as barras ligadas a ele"}
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.9} />
        </GlassButton>
      </div>
      {member ? (
        <MemberFields member={member} vertical={name.startsWith("P")} onPatch={onPatch} />
      ) : (
        <NodeFields node={node} onPatch={onPatch} />
      )}
    </div>
  );
}