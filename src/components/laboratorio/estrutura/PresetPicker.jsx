import { PRESETS } from "@/lib/frame/model";

export default function PresetPicker({ onPick }) {
  return (
    <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 [scrollbar-width:none]">
      <span className="shrink-0 text-[12.5px] text-ink-muted">Modelos prontos</span>
      {PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => onPick(preset.create())}
          className="min-h-[40px] shrink-0 rounded-full bg-ink/[0.07] px-4 text-[12.5px] font-semibold text-ink-soft transition-colors hover:bg-ink/[0.13] hover:text-ink"
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
}