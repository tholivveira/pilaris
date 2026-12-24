import { useState } from "react";
import { FileDown, Loader2, Sheet } from "lucide-react";
import { toast } from "sonner";
import GlassButton from "@/components/glass/GlassButton";

const FORMATS = [
  { id: "pdf", label: "Exportar PDF", icon: FileDown },
  { id: "csv", label: "Exportar planilha", icon: Sheet },
];

/** `onExport(formato)` recebe "pdf" ou "csv" e pode ser assíncrono. */
export default function ExportButtons({ onExport, disabled = false }) {
  const [busy, setBusy] = useState(null);

  const run = async (format) => {
    setBusy(format);
    try {
      await onExport(format);
    } catch {
      toast.error("Não foi possível exportar agora. Tente novamente.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {FORMATS.map(({ id, label, icon: Icon }) => (
        <GlassButton key={id} variant="glass" size="sm" disabled={disabled || busy !== null} onClick={() => run(id)}>
          {busy === id ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.9} />
          ) : (
            <Icon className="h-4 w-4" strokeWidth={1.9} />
          )}
          {label}
        </GlassButton>
      ))}
    </div>
  );
}