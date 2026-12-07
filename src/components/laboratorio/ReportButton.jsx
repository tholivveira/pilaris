import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import { downloadReport } from "@/lib/report";

export default function ReportButton({ title, subtitle, blocks, note, filename, className }) {
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    setBusy(true);
    try {
      await downloadReport({ title, subtitle, blocks, note, filename });
    } finally {
      setBusy(false);
    }
  };

  return (
    <GlassButton variant="glass" size="sm" className={className} disabled={busy} onClick={generate}>
      {busy ? (
        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.9} />
      ) : (
        <FileDown className="h-4 w-4" strokeWidth={1.9} />
      )}
      {busy ? "Gerando PDF" : "Relatório PDF"}
    </GlassButton>
  );
}