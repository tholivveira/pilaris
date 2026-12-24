import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { attachLens } from "@/lib/liquid-lens";

/**
 * Superfície flutuante sobre o conteúdo (barras e campos).
 * Refração e desfoque ficam em camadas separadas: sem suporte à primeira, o desfoque continua valendo.
 */
export default function GlassBar({ as: Tag = "div", className, children, ...props }) {
  const lensRef = useRef(null);

  useEffect(() => {
    // Só navegadores Chromium aplicam filtros SVG ao fundo.
    const chromium = navigator.userAgentData?.brands?.some(({ brand }) => brand === "Chromium");
    return chromium ? attachLens(lensRef.current) : undefined;
  }, []);

  return (
    <Tag className={cn("glass glass-lens", className)} {...props}>
      <span ref={lensRef} aria-hidden="true" className="glass-refract" />
      <span aria-hidden="true" className="glass-frost" />
      {children}
    </Tag>
  );
}