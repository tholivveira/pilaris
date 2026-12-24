import { useEffect, useRef, useState } from "react";
import { createFlame } from "@/lib/flame";

/** Chama alimentada por um reservatório: `burned` (0..1) é a parte da meta já consumida. */
export default function FuelBurner({ burned }) {
  const canvasRef = useRef(null);
  const flameRef = useRef(null);
  const [level, setLevel] = useState(100);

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
    // O tanque começa cheio e esvazia até o nível atual.
    const timer = window.setTimeout(() => setLevel((1 - burned) * 100), 250);
    return () => window.clearTimeout(timer);
  }, [burned]);

  return (
    <div
      aria-hidden="true"
      className="dark relative h-[164px] w-[108px] shrink-0 overflow-hidden rounded-[22px] border border-ink/15 bg-surface shadow-[inset_0_1px_0_var(--glass-inner)]"
    >
      <canvas ref={canvasRef} className="absolute inset-x-0 top-1 h-[112px] w-full" />
      <div className="absolute bottom-[45px] left-1/2 h-[8px] w-[14px] -translate-x-1/2 rounded-t-[4px] bg-ink-muted" />
      <div className="absolute inset-x-2.5 bottom-2.5 h-[36px] overflow-hidden rounded-[12px] border border-ink/25 bg-ink/[0.06]">
        <div
          className="fuel-liquid absolute inset-x-0 bottom-0 transition-[height] duration-[2200ms] ease-out"
          style={{ height: `${level}%` }}
        />
        <div className="absolute inset-x-2 top-1 h-[5px] rounded-full bg-ink/25 blur-[1px]" />
      </div>
    </div>
  );
}