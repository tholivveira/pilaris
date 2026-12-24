import { base44 } from "@/api/base44Client";

const AGENT = "tutor_pilaris";

export const startConversation = (userId, text) =>
  base44.agents.createConversation({
    agent_name: AGENT,
    metadata: { name: text.slice(0, 70), user_id: userId },
  });

// Filtra pelo dono: um administrador não deve ver as conversas dos alunos aqui.
export async function listConversations(userId) {
  const conversations = await base44.agents.listConversations({ agent_name: AGENT });
  return conversations
    .filter((item) => item.metadata?.user_id === userId)
    .sort((a, b) => String(b.created_date).localeCompare(String(a.created_date)));
}

export const loadConversation = (id) =>
  base44.agents.getConversation(id).catch((error) => {
    if (error?.status === 404) return null;
    throw error;
  });

export const sendMessage = (conversation, content) =>
  base44.agents.addMessage(conversation, { role: "user", content });

export const watchConversation = (id, onMessages) =>
  base44.agents.subscribeToConversation(id, (data) => onMessages(data.messages ?? []));