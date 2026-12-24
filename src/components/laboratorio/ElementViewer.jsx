import { useEffect, useRef } from "react";
import StageControls from "@/components/glass/StageControls";
import { createStage, disposeModel } from "@/lib/stage3d";
import { buildElement } from "@/lib/element-model";
import { ELEMENT_VIEWS } from "@/lib/elements3d";

const HOME = ELEMENT_VIEWS[0];

/** `view` = { id, key }: a chave muda a cada pedido, mesmo repetindo a vista. */
export default function ElementViewer({ kind, size, mode, loadText, reactionText, showSizes, dark = true, view, onReset }) {
  const hostRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    // Sem WebGL a página continua funcionando, apenas sem o modelo 3D.
    const stage = createStage(hostRef.current, {
      yaw: HOME.yaw,
      pitch: HOME.pitch,
      dark,
      grid: true,
      wheel: true,
      touchAction: "none",
      label: "Modelo 3D interativo do elemento estrutural. Setas giram, mais e menos controlam o zoom.",
    });
    stageRef.current = stage;
    return () => {
      stageRef.current = null;
      stage?.dispose();
    };
  }, [dark]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const dimensions = { x: size.x, y: size.y, z: size.z };
    const model = buildElement(kind, dimensions, { dark, mode, loadText, reactionText, showSizes });
    stage.scene.add(model.root);
    stage.frame(model.radius, { x: size.x / 2, y: size.y / 2, z: size.z / 2 });
    stage.setFloor(model.floor, model.radius);
    return () => {
      stage.scene.remove(model.root);
      disposeModel(model.root);
    };
  }, [kind, size.x, size.y, size.z, dark, mode, loadText, reactionText, showSizes]);

  useEffect(() => {
    if (!view.key) return;
    const next = ELEMENT_VIEWS.find((item) => item.id === view.id) ?? HOME;
    stageRef.current?.view(next.yaw, next.pitch, next !== HOME);
  }, [view]);

  return (
    <div className="relative">
      <div ref={hostRef} className="h-[380px] w-full sm:h-[540px]" />
      <StageControls onZoom={(factor) => stageRef.current?.zoomBy(factor)} onReset={onReset} />
    </div>
  );
}