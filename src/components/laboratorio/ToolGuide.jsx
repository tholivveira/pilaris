import GlassCard from "@/components/glass/GlassCard";
import { LAB_GUIDES } from "@/lib/lab-guides";
import { useActivePath } from "@/lib/navigation";

export default function ToolGuide() {
  const guide = LAB_GUIDES[useActivePath()];
  if (!guide) return null;

  return (
    <GlassCard as="section" radius="lg" className="p-5 sm:p-6">
      <h2 className="font-heading text-[17px] font-extrabold tracking-[-0.02em] text-ink">Entenda o cálculo</h2>
      <p className="mt-2 max-w-[68ch] text-[13.5px] leading-relaxed text-ink-soft">{guide.idea}</p>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div>
          <h3 className="text-[13px] font-bold text-ink">Passo a passo</h3>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[12.5px] leading-relaxed text-ink-soft">
            {guide.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className="text-[13px] font-bold text-ink">Erros comuns</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[12.5px] leading-relaxed text-ink-soft">
            {guide.mistakes.map((mistake) => (
              <li key={mistake}>{mistake}</li>
            ))}
          </ul>
        </div>
      </div>
    </GlassCard>
  );
}