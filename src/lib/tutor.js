import { base44 } from "@/api/base44Client";

const AGENT = "tutor_pilaris";

export const startConversation = (userId, text) =>
  base44.agents.createConversation({
    agent_name: AGENT,
    metadata: { name: text.slice(0, 70), user_id: userId },
  });

// `created_by_id` é gravado pela plataforma; `metadata` vem do navegador e não prova a posse.
const isOwner = (conversation, userId) => Boolean(userId) && conversation?.created_by_id === userId;

// Pede ao servidor só as conversas do próprio aluno, inclusive para administradores.
export async function listConversations(userId) {
  const conversations = await base44.agents.listConversations({ q: { agent_name: AGENT, created_by_id: userId } });
  return conversations
    .filter((item) => isOwner(item, userId) && item.metadata?.user_id === userId)
    .sort((a, b) => String(b.created_date).localeCompare(String(a.created_date)));
}

/** Conversa do próprio aluno. A de outra pessoa volta como inexistente. */
export async function loadConversation(id, userId) {
  const conversation = await base44.agents.getConversation(id).catch((error) => {
    if (error?.status === 404 || error?.status === 403) return null;
    throw error;
  });
  return isOwner(conversation, userId) ? conversation : null;
}

export const sendMessage = (conversation, content) =>
  base44.agents.addMessage(conversation, { role: "user", content });

export const watchConversation = (id, onMessages) =>
  base44.agents.subscribeToConversation(id, (data) => onMessages(data.messages ?? []));