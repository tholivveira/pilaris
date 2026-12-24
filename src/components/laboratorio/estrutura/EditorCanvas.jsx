import { useRef, useState } from "react";
import StageControls from "@/components/glass/StageControls";
import FrameDrawing from "@/components/laboratorio/estrutura/FrameDrawing";
import { Label } from "@/components/laboratorio/estrutura/SvgParts";
import { useSize } from "@/hooks/use-size";
import { cn } from "@/lib/utils";
import { fmt } from "@/lib/calculos";
import { snap } from "@/lib/frame/model";
import { deformationFactor, hitTest, makeView } from "@/lib/frame/view";

const HOME = { zoom: 1, dx: 0, dy: 0 };

/** Vigas ficam na horizontal e pilares na vertical; a barra livre aceita qualquer ângulo. */
const constrain = (tool, from, to) => {
  if (tool === "viga") return { x: to.x, y: from.y };
  if (tool === "pilar") return { x: from.x, y: to.y };
  return to;
};
const same = (a, b) => a.x === b.x && a.y === b.y;

export default function EditorCanvas({ tool, model, result, selected, onSelect, onDraw, onMove, onKeyDown, ...drawing }) {
  const boxRef = useRef(null);
  const size = useSize(boxRef);
  const [camera, setCamera] = useState(HOME);
  const [sketch, setDraft] = useState(null);
  // Trocar de ferramenta descarta a barra começada com a anterior.
  const draft = sketch?.tool === tool ? sketch : null;
  const [drag, setDrag] = useState(null);
  // O enquadramento congela durante o arraste para o desenho não fugir do dedo.
  const view = drag?.view ?? makeView(size, model.nodes, camera);

  const locate = (event) => {
    const box = boxRef.current.getBoundingClientRect();
    const px = event.clientX - box.left;
    const py = event.clientY - box.top;
    return { px, py, world: snap(view.toWorld(px, py)) };
  };

  const onPointerDown = (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const { px, py, world } = locate(event);
    if (tool !== "select") {
      setDraft(draft ? { ...draft, to: constrain(tool, draft.from, world) } : { tool, from: world, to: world });
      return;
    }
    const hit = hitTest(model, view, px, py);
    onSelect(hit);
    if (hit?.type === "node") setDrag({ kind: "node", id: hit.id, view, key: `mover-${hit.id}-${event.timeStamp}` });
    else if (!hit) setDrag({ kind: "pan", px, py, camera });
  };

  const onPointerMove = (event) => {
    if (!view) return;
    const { px, py, world } = locate(event);
    if (draft) setDraft({ ...draft, to: constrain(tool, draft.from, world) });
    if (drag?.kind === "node") onMove(drag.id, world, drag.key);
    if (drag?.kind === "pan") {
      setCamera({ ...drag.camera, dx: drag.camera.dx + px - drag.px, dy: drag.camera.dy + py - drag.py });
    }
  };

  const onPointerUp = () => {
    setDrag(null);
    // Tocar sem arrastar marca o início; o próximo toque marca o fim.
    if (draft && !same(draft.from, draft.to)) {
      onDraw(draft.from, draft.to);
      setDraft(null);
    }
  };

  const cancel = () => {
    setDrag(null);
    setDraft(null);
  };

  const factor = view && result.ok ? deformationFactor(view, result.maxDisp) : 0;

  return (
    <div
      ref={boxRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-label="Área de desenho da estrutura"
      className="relative h-[430px] overflow-hidden rounded-[22px] border border-ink/10 bg-surface/60 outline-none focus-visible:ring-2 focus-visible:ring-brand sm:h-[520px]"
    >
      {view ? (
        <svg
          width={view.width}
          height={view.height}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={cancel}
          className={cn("absolute inset-0 touch-none", tool === "select" ? "cursor-default" : "cursor-crosshair")}
        >
          <FrameDrawing
            view={view}
            model={model}
            members={result.members}
            reactions={result.reactions}
            factor={factor}
            selected={selected}
            {...drawing}
          />
          {draft ? (
            <g>
              <line
                x1={view.X(draft.from.x)}
                y1={view.Y(draft.from.y)}
                x2={view.X(draft.to.x)}
                y2={view.Y(draft.to.y)}
                strokeWidth={5}
                strokeLinecap="round"
                className="stroke-brand2"
              />
              <circle cx={view.X(draft.from.x)} cy={view.Y(draft.from.y)} r={7} className="fill-brand2" />
              <Label x={view.X(draft.to.x) + 14} y={view.Y(draft.to.y) - 14} anchor="start" className="fill-brand2">
                {fmt(Math.hypot(draft.to.x - draft.from.x, draft.to.y - draft.from.y), 1)} m
              </Label>
            </g>
          ) : null}
        </svg>
      ) : null}
      <StageControls
        onZoom={(ratio) => setCamera((prev) => ({ ...prev, zoom: Math.min(4, Math.max(0.3, prev.zoom / ratio)) }))}
        onReset={() => setCamera(HOME)}
      />
      {factor && ["tensoes", "deformada"].includes(drawing.mode) ? (
        <p className="num pointer-events-none absolute left-4 top-3 text-[11px] text-ink-muted">
          Deformada ampliada {fmt(factor, 0)}×
        </p>
      ) : null}
    </div>
  );
}