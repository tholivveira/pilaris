import { useEffect, useRef } from "react";
import { createStage, disposeModel } from "@/lib/stage3d";
import { buildElement } from "@/lib/element-model";

const VIEW = { yaw: 0.7, pitch: 0.3 };

export default function ElementViewer({ kind, size, loaded = true, xray = false, dark = true, resetKey = 0 }) {
  const hostRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    // Sem WebGL a página continua funcionando, apenas sem o modelo 3D.
    const stage = createStage(hostRef.current, {
      ...VIEW,
      dark,
      grid: true,
      wheel: true,
      touchAction: "none",
      label: "Modelo 3D interativo do elemento estrutural. Use as setas para girar.",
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
    const model = buildElement(kind, { x: size.x, y: size.y, z: size.z }, { dark, xray, loaded });
    stage.scene.add(model.root);
    stage.frame(model.radius);
    stage.setFloor(model.floor, model.radius);
    return () => {
      stage.scene.remove(model.root);
      disposeModel(model.root);
    };
  }, [kind, size.x, size.y, size.z, dark, xray, loaded]);

  useEffect(() => {
    if (resetKey) stageRef.current?.view(VIEW.yaw, VIEW.pitch);
  }, [resetKey]);

  return <div ref={hostRef} className="h-[340px] w-full sm:h-[440px]" />;
}