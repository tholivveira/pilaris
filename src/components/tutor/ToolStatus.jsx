import { AlertCircle, Check, Loader2 } from "lucide-react";

const RUNNING = ["pending", "running", "in_progress"];
const FAILED = ["failed", "error"];

/** Mostra só o estado da consulta, sem parâmetros nem resultados técnicos. */
export default function ToolStatus({ toolCall }) {
  const projection = toolCall.display_projection ?? {};
  const running = RUNNING.includes(toolCall.status);
  const failed = FAILED.includes(toolCall.status);

  let Icon = Check;
  let label = projection.label || "Dados consultados";
  if (running) {
    Icon = Loader2;
    label = projection.active_label || "Consultando os dados";
  } else if (failed) {
    Icon = AlertCircle;
    label = projection.error_label || "Não foi possível consultar os dados";
  }

  return (
    <p className="flex items-center gap-1.5 text-[11.5px] text-ink-muted">
      <Icon className={running ? "h-3 w-3 animate-spin" : "h-3 w-3"} strokeWidth={2.2} />
      {label}
    </p>
  );
}