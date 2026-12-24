import { useEffect, useState } from "react";

/** Reprodução em ciclo de uma simulação; `time` vai de 0 a `duration`. */
export function usePlayback(duration, speed) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing || !duration) return undefined;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const step = ((now - last) / 1000) * speed;
      last = now;
      setTime((current) => (current + step) % duration);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, duration, speed]);

  return {
    time: Math.min(time, duration),
    playing,
    toggle: () => setPlaying((current) => !current),
    seek: (next) => {
      setPlaying(false);
      setTime(next);
    },
  };
}