import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import GlassCard from "@/components/glass/GlassCard";
import GlassButton from "@/components/glass/GlassButton";
import ChatComposer from "@/components/tutor/ChatComposer";
import ConversationList from "@/components/tutor/ConversationList";
import { listConversations, sendMessage, startConversation } from "@/lib/tutor";

export const Route = createFileRoute("/_authed/tutor/")({
  loader: ({ context }) => listConversations(context.user.id),
  head: () => ({ meta: [{ title: "Tutor IA · Pilaris" }] }),
  component: TutorPage,
});

const SUGGESTIONS = [
  "O que devo estudar agora?",
  "Como foi meu desempenho nos simulados?",
  "Explique momento fletor com um exemplo",
  "Qual livro me ajuda com fundações?",
];

function TutorPage() {
  const conversations = Route.useLoaderData();
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const start = async (text) => {
    setBusy(true);
    try {
      const conversation = await startConversation(user.id, text);
      // Não espera a resposta: ela aparece ao vivo na página da conversa.
      sendMessage(conversation, text).catch(() =>
        toast.error("Não foi possível enviar sua mensagem. Tente novamente."),
      );
      await navigate({ to: "/tutor/$conversationId", params: { conversationId: conversation.id } });
      return true;
    } catch {
      toast.error("Não foi possível iniciar a conversa. Tente novamente.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <GlassCard radius="lg" className="p-6 sm:p-8">
        <h1 className="display-title text-[28px] text-ink sm:text-[34px]">Tutor IA</h1>
        <p className="mt-2 max-w-[52ch] text-[13.5px] leading-relaxed text-ink-soft">
          Tire dúvidas de Engenharia Civil e receba indicações com base nas aulas, no acervo e no seu progresso.
        </p>
        <div className="mt-6">
          <ChatComposer onSend={start} busy={busy} autoFocus />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((text) => (
            <GlassButton key={text} variant="glass" size="sm" disabled={busy} onClick={() => start(text)}>
              {text}
            </GlassButton>
          ))}
        </div>
        <p className="mt-5 text-[11.5px] text-ink-muted">
          O Tutor pode errar. Para projetos reais, confira as normas e consulte um engenheiro habilitado.
        </p>
      </GlassCard>

      <ConversationList conversations={conversations} />
    </div>
  );
}