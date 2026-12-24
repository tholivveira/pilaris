import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import ToolGuide from "@/components/laboratorio/ToolGuide";
import ToolSwitcher from "@/components/laboratorio/ToolSwitcher";

export default function CalcPage({ eyebrow = "Laboratório", title, description, children }) {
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

      {children}

      <ToolGuide />
    </div>
  );
}