import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import { downloadReport } from "@/lib/report";

/** Recebe o conteúdo pronto (`title`, `blocks`...) ou `build`, que o monta só no clique. */
export default function ReportButton({ build, label = "Relatório PDF", variant = "glass", className, onDone, ...report }) {
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    setBusy(true);
    try {
      // Deixa o estado de espera aparecer antes do cálculo.
      await new Promise((resolve) => setTimeout(resolve, 40));
      await downloadReport(build ? await build() : report);
      onDone?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <GlassButton variant={variant} size="sm" className={className} disabled={busy} onClick={generate}>
      {busy ? (
        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.9} />
      ) : (
        <FileDown className="h-4 w-4" strokeWidth={1.9} />
      )}
      {busy ? "Gerando PDF" : label}
    </GlassButton>
  );
}