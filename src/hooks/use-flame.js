import { useEffect, useRef } from "react";
import { createFlame } from "@/lib/flame";

/** Liga a chama a um canvas. Ela cresce com `burned` (0 a 1) e dá uma labareda a cada avanço. */
export function useFlame(burned) {
  const canvasRef = useRef(null);
  const flameRef = useRef(null);
  const previous = useRef(0);

  useEffect(() => {
    const flame = createFlame(canvasRef.current);
    flameRef.current = flame;
    return () => {
      flameRef.current = null;
      flame?.dispose();
    };
  }, []);

  useEffect(() => {
    flameRef.current?.setPower(burned);
    if (burned > previous.current) flameRef.current?.flare();
    previous.current = burned;
  }, [burned]);

  return canvasRef;
}