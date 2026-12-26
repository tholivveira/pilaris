import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Calculator, Waves } from "lucide-react";
import { toast } from "sonner";
import GlassCard from "@/components/glass/GlassCard";
import { glassButton } from "@/components/glass/GlassButton";
import CalcPage from "@/components/laboratorio/CalcPage";
import Notice from "@/components/laboratorio/Notice";
import Segmented from "@/components/laboratorio/Segmented";
import EditorCanvas from "@/components/laboratorio/estrutura/EditorCanvas";
import EditorResults from "@/components/laboratorio/estrutura/EditorResults";
import EditorToolbar, { TOOLS } from "@/components/laboratorio/estrutura/EditorToolbar";
import Inspector from "@/components/laboratorio/estrutura/Inspector";
import LayerToggles from "@/components/laboratorio/estrutura/LayerToggles";
import LoadResponse from "@/components/laboratorio/estrutura/LoadResponse";
import PresetPicker from "@/components/laboratorio/estrutura/PresetPicker";
import ProjectExports from "@/components/laboratorio/estrutura/ProjectExports";
import SectionProbe from "@/components/laboratorio/estrutura/SectionProbe";
import { useStructure } from "@/hooks/use-structure";
import { VIEW_MODES } from "@/lib/frame/modes";
import { MAX_MEMBERS, addMember, emptyModel, memberNames, moveNode, patchMember, patchNode, removeItem } from "@/lib/frame/model";
import { analyze } from "@/lib/frame/static";

export const Route = createFileRoute("/_authed/laboratorio/portico")({
  head: () => ({ meta: [{ title: "Editor de estruturas · Pilaris" }] }),
  component: PorticoPage,
});

function PorticoPage() {
  const { model, change, ...history } = useStructure();
  const [tool, setTool] = useState("select");
  const [mode, setMode] = useState("tensoes");
  const [selected, setSelected] = useState(null);
  const [show, setShow] = useState({ loads: true, reactions: true, names: true });

  const result = useMemo(() => analyze(model), [model]);
  const names = useMemo(() => memberNames(model), [model]);
  const probed = result.ok
    ? (result.members.find((item) => item.id === selected?.id) ?? result.critical)
    : null;

  const draw = (from, to) => {
    const next = addMember(model, from, to);
    if (next === model) {
      toast.error(`O desenho aceita até ${MAX_MEMBERS} barras.`);
      return;
    }
    change(() => next);
    if (next.members.length > model.members.length) setSelected({ type: "member", id: next.members.at(-1).id });
  };

  const replace = (next) => {
    change(() => next);
    setSelected(null);
  };

  const patch = (values) => {
    const apply = selected.type === "member" ? patchMember : patchNode;
    change((current) => apply(current, selected.id, values), `${selected.id}-${Object.keys(values)[0]}`);
  };

  const remove = () => {
    if (!selected) return;
    change((current) => removeItem(current, selected));
    setSelected(null);
  };

  const onKeyDown = (event) => {
    const command = event.ctrlKey || event.metaKey;
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      remove();
    } else if (command && event.key.toLowerCase() === "z") {
      event.preventDefault();
      if (event.shiftKey) history.redo();
      else history.undo();
    }
  };

  return (
    <CalcPage
      title="Editor de estruturas"
      description="Desenhe vigas e pilares e veja tensões, deformações e reações mudarem na hora."
    >
      <GlassCard radius="lg" className="space-y-3 p-3 sm:p-4">
        <EditorToolbar tool={tool} onTool={setTool} history={history} onClear={() => replace(emptyModel())} />
        <PresetPicker onPick={replace} />
        <EditorCanvas
          tool={tool}
          model={model}
          names={names}
          result={result}
          mode={mode}
          show={show}
          maxStress={result.ok ? Math.max(...result.members.map((item) => item.maxStress), 0.01) : 1}
          selected={selected}
          onSelect={setSelected}
          onDraw={draw}
          onMove={(id, point, key) => change((current) => moveNode(current, id, point), key)}
          onKeyDown={onKeyDown}
        />
        <Segmented options={VIEW_MODES} value={mode} onChange={setMode} />
        <LayerToggles
          show={show}
          onShow={setShow}
          selfWeight={model.selfWeight}
          onSelfWeight={(selfWeight) => change((current) => ({ ...current, selfWeight }))}
        />
        <p className="px-1 text-[12.5px] leading-relaxed text-ink-muted">
          {tool === "select" ? VIEW_MODES.find((item) => item.id === mode).hint : TOOLS.find((item) => item.id === tool).hint}
        </p>
        {result.ok ? null : <Notice tone="warn">{result.reason}</Notice>}
      </GlassCard>

      <div className="grid gap-5 md:grid-cols-2">
        <GlassCard radius="lg" className="p-5">
          <Inspector model={model} names={names} selected={selected} onPatch={patch} onRemove={remove} />
        </GlassCard>
        {probed ? (
          <GlassCard radius="lg" className="p-5">
            <SectionProbe member={probed} name={names.get(probed.id)} />
          </GlassCard>
        ) : null}
      </div>

      {result.ok ? (
        <>
          <EditorResults model={model} result={result} names={names} selected={selected} onSelect={setSelected} />
          <LoadResponse model={model} names={names} selected={selected} onSelect={setSelected} />
          <ProjectExports model={model} onName={(name) => change((current) => ({ ...current, name }), "name")} />
          <div className="flex flex-wrap gap-3">
            <Link to="/laboratorio/dinamica" className={glassButton({ size: "lg", className: "w-full sm:w-auto" })}>
              <Waves className="h-4 w-4" strokeWidth={2} />
              Testar com cargas dinâmicas
            </Link>
            <Link to="/laboratorio/orcamento" className={glassButton({ variant: "glass", size: "lg", className: "w-full sm:w-auto" })}>
              <Calculator className="h-4 w-4" strokeWidth={2} />
              Orçar materiais
            </Link>
          </div>
        </>
      ) : null}
    </CalcPage>
  );
}