import { useState } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import GlassBar from "@/components/glass/GlassBar";
import GlassButton from "@/components/glass/GlassButton";

/** `onSend(texto)` retorna true quando a mensagem foi enviada; em caso de falha o texto permanece. */
export default function ChatComposer({ onSend, busy = false, autoFocus = false }) {
  const [text, setText] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    const content = text.trim();
    if (!content || busy) return;
    setText("");
    const sent = await onSend(content);
    if (!sent) setText(content);
  };

  const onKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
  };

  return (
    <GlassBar as="form" onSubmit={submit} className="flex items-end gap-2 rounded-[28px] p-2 pl-5">
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
        rows={1}
        maxLength={4000}
        autoFocus={autoFocus}
        aria-label="Mensagem para o Tutor"
        placeholder="Escreva sua dúvida"
        className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent py-2.5 text-[16px] leading-6 text-ink outline-none [field-sizing:content] placeholder:text-ink-muted"
      />
      <GlassButton type="submit" size="icon" aria-label="Enviar" disabled={busy || !text.trim()} className="shrink-0">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" strokeWidth={2.4} />}
      </GlassButton>
    </GlassBar>
  );
}