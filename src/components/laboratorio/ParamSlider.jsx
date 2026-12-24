import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { parseNum } from "@/lib/calculos";

/** Valor ajustável pelo controle deslizante ou digitado. */
export default function ParamSlider({ label, unit, value, min, max, step = 1, onChange }) {
  const [text, setText] = useState(null);

  const commit = () => {
    if (text?.trim()) onChange(Math.min(max, Math.max(min, parseNum(text))));
    setText(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[12.5px] font-semibold text-ink-soft">{label}</span>
        <span className="flex items-baseline gap-1.5 rounded-full bg-ink/[0.07] px-3 py-1.5 focus-within:ring-2 focus-within:ring-brand">
          <input
            aria-label={label}
            inputMode="decimal"
            value={text ?? String(value).replace(".", ",")}
            onFocus={(event) => event.target.select()}
            onChange={(event) => setText(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
            className="num w-[52px] bg-transparent text-right text-[14px] font-semibold text-ink outline-none"
          />
          <span className="num text-[11px] text-ink-muted">{unit}</span>
        </span>
      </div>
      <Slider
        aria-label={label}
        className="mt-2 h-8"
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([next]) => onChange(Number(next.toFixed(3)))}
      />
    </div>
  );
}