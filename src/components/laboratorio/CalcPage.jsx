import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import GoalStrip from "@/components/home/GoalStrip";
import ToolGuide from "@/components/laboratorio/ToolGuide";
import ToolSwitcher from "@/components/laboratorio/ToolSwitcher";
import { useStudyTimer } from "@/hooks/use-study-timer";

export default function CalcPage({ eyebrow = "Laboratório", title, description, children }) {
  const touchCalc = useStudyTimer("laboratorio");

  // Só entradas de cálculo contam: números, listas, controles deslizantes e o desenho.
  const onInput = ({ target }) => target.matches('[inputmode="decimal"], select') && touchCalc();
  const onPointerUp = ({ target }) => {
    if (target.closest("button, a, [data-scrub]")) return;
    if (target.closest("[data-orientation], svg")) touchCalc();
  };
  const onKeyUp = ({ target, key }) => {
    if (target.closest("[data-scrub]")) return;
    if (target.matches('[role="slider"]') && key.startsWith("Arrow")) touchCalc();
  };

  return (
    <div className="space-y-5">
      <Link
        to="/laboratorio"
        className="inline-flex min-h-[36px] items-center gap-1.5 text-[13px] font-semibold text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2} />
        Laboratório
      </Link>

      <ToolSwitcher />

      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display-title mt-2 text-[26px] text-ink sm:text-[32px]">{title}</h1>
        {description ? <p className="mt-2 max-w-[54ch] text-[13px] leading-relaxed text-ink-soft">{description}</p> : null}
      </div>

      <GoalStrip />

      <div className="space-y-5" onInput={onInput} onPointerUp={onPointerUp} onKeyUp={onKeyUp}>
        {children}
      </div>

      <ToolGuide />
    </div>
  );
}