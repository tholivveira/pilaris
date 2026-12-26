import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import ChatThread from "@/components/tutor/ChatThread";
import { loadConversation } from "@/lib/tutor";

export const Route = createFileRoute("/_authed/tutor/$conversationId")({
  gcTime: 0, // ao reabrir, busca as mensagens mais recentes em vez da versão em cache
  loader: async ({ params, context }) => {
    const conversation = await loadConversation(params.conversationId, context.user.id);
    if (!conversation) throw notFound();
    return conversation;
  },
  head: () => ({ meta: [{ title: "Conversa com o Tutor · Pilaris" }] }),
  component: ConversationPage,
});

function ConversationPage() {
  const conversation = Route.useLoaderData();

  return (
    <div className="space-y-4">
      <Link
        to="/tutor"
        className="inline-flex min-h-[36px] items-center gap-1.5 text-[13px] font-semibold text-ink-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2} />
        Tutor IA
      </Link>
      <h1 className="sr-only">Conversa com o Tutor</h1>
      <ChatThread key={conversation.id} conversation={conversation} />
    </div>
  );
}