import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import ChatComposer from "@/components/tutor/ChatComposer";
import MessageBubble from "@/components/tutor/MessageBubble";
import { sendMessage, watchConversation } from "@/lib/tutor";

const visible = (messages) => messages.filter(({ role }) => role === "user" || role === "assistant");

export default function ChatThread({ conversation }) {
  const [messages, setMessages] = useState(() => visible(conversation.messages ?? []));
  const [sending, setSending] = useState(false);
  const followRef = useRef(true);

  useEffect(
    () => watchConversation(conversation.id, (next) => setMessages(visible(next))),
    [conversation.id],
  );

  // Acompanha a resposta, a menos que o aluno tenha rolado para reler algo.
  useEffect(() => {
    const onScroll = () => {
      const page = document.documentElement;
      followRef.current = page.scrollHeight - window.scrollY - window.innerHeight < 160;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (followRef.current) window.scrollTo({ top: document.documentElement.scrollHeight });
  }, [messages]);

  const send = async (content) => {
    const optimistic = { role: "user", content };
    followRef.current = true;
    setSending(true);
    setMessages((current) => [...current, optimistic]);
    try {
      await sendMessage(conversation, content);
      return true;
    } catch {
      setMessages((current) => current.filter((message) => message !== optimistic));
      toast.error("Não foi possível enviar sua mensagem. Tente novamente.");
      return false;
    } finally {
      setSending(false);
    }
  };

  const waiting = messages.at(-1)?.role === "user";

  return (
    <div className="flex min-h-[calc(100dvh-19rem)] flex-col">
      <div className="flex-1 space-y-4 pb-6" aria-live="polite">
        {messages.length ? null : (
          <p className="py-10 text-center text-[13px] text-ink-muted">Envie sua pergunta para começar.</p>
        )}
        {messages.map((message, index) => (
          <MessageBubble key={message.id ?? index} message={message} />
        ))}
        {waiting ? (
          <p className="flex items-center gap-2 text-[12.5px] text-ink-muted">
            <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2} />
            O Tutor está pensando
          </p>
        ) : null}
      </div>
      <div className="sticky bottom-[96px] z-20 lg:bottom-6">
        <ChatComposer onSend={send} busy={sending} />
      </div>
    </div>
  );
}