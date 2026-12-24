import { useEffect } from "react";

/** Reflexo que segue o cursor em toda superfície de vidro + lente de refração. */
export default function LiquidGlassEffects() {
  useEffect(() => {
    // Só navegadores Chromium aplicam filtros SVG ao fundo; os demais mantêm o desfoque.
    const chromium = navigator.userAgentData?.brands?.some(({ brand }) => brand === "Chromium");
    if (chromium) document.documentElement.dataset.refract = "on";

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

  return (
    <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
      <filter id="liquid-lens" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.009 0.014" numOctaves="2" seed="7" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="3" result="lens" />
        <feDisplacementMap in="SourceGraphic" in2="lens" scale="64" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}