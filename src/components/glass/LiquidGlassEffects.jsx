import { useEffect } from "react";

/** A luz da borda do vidro acompanha o cursor. */
export default function LiquidGlassEffects() {
  useEffect(() => {
    let frame = 0;
    const onMove = (event) => {
      if (event.pointerType === "touch") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const surface = event.target.closest?.(".glass");
        if (!surface) return;
        const box = surface.getBoundingClientRect();
        surface.style.setProperty("--mx", `${event.clientX - box.left}px`);
        surface.style.setProperty("--my", `${event.clientY - box.top}px`);
      });
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
    };
  }, []);

  return null;
}