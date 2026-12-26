import { useState } from "react";
import { Highlighter } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

/** Barra flutuante do modo anotador: mostra o trecho selecionado e recebe o comentário. */
export default function AnnotatorBar({ quote, saving, onSave, onClear, low }) {
  const [text, setText] = useState("");
  const close = () => {
    setText("");
    onClear();
  };

  return (
    <div className={cn("pointer-events-none fixed inset-x-4 z-40 flex justify-center", low ? "bottom-4" : "bottom-[104px] lg:bottom-6")}>
      <div className="pointer-events-auto w-full max-w-[520px] rounded-[24px] border border-ink/15 bg-surface-solid p-4 shadow-2xl">
        {quote ? (
          <div className="space-y-3">
            <blockquote className="line-clamp-3 border-l-2 border-brand2 pl-3 text-[13px] leading-relaxed text-ink-soft">{quote}</blockquote>
            <Textarea
              aria-label="Comentário do trecho"
              rows={2}
              maxLength={4000}
              value={text}
              placeholder="Comentário (opcional)"
              onChange={(event) => setText(event.target.value)}
              className="rounded-[14px] border-ink/15 text-ink"
            />
            <div className="flex gap-2">
              <GlassButton size="sm" disabled={saving} onClick={() => onSave(text, close)}>
                {saving ? "Salvando" : "Salvar trecho"}
              </GlassButton>
              <GlassButton size="sm" variant="quiet" onClick={close}>Cancelar</GlassButton>
            </div>
          </div>
        ) : (
          <p className="flex items-center gap-2.5 text-[13px] font-medium text-ink-soft">
            <Highlighter className="h-4 w-4 shrink-0 text-brand2" strokeWidth={2} />
            Selecione um trecho da aula para destacar e comentar.
          </p>
        )}
      </div>
    </div>
  );
}