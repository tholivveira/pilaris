import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function NumberField({ label, unit, value, onChange, hint }) {
  return (
    <div>
      <Label className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-ink-muted">{label}</Label>
      <div className="mt-1.5 flex items-center gap-2 rounded-[14px] border border-ink/12 bg-ink/[0.04] px-3 focus-within:border-brand/50">
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          inputMode="decimal"
          className="num h-11 border-0 bg-transparent px-0 text-[15px] font-semibold text-ink shadow-none focus-visible:ring-0"
        />
        {unit ? <span className="num shrink-0 text-[11.5px] text-ink-muted">{unit}</span> : null}
      </div>
      {hint ? <p className="mt-1 text-[10.5px] leading-snug text-ink-muted">{hint}</p> : null}
    </div>
  );
}