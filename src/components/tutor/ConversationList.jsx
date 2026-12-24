import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import GlassCard from "@/components/glass/GlassCard";

export default function ConversationList({ conversations }) {
  if (!conversations.length) return null;

  return (
    <section>
      <h2 className="mb-3 px-1 font-heading text-[16px] font-extrabold tracking-[-0.02em] text-ink">
        Conversas anteriores
      </h2>
      <GlassCard className="divide-y divide-ink/10 px-5 py-1">
        {conversations.map((item) => (
          <Link
            key={item.id}
            to="/tutor/$conversationId"
            params={{ conversationId: item.id }}
            className="flex min-h-[52px] items-center gap-3 text-ink-soft transition-colors hover:text-ink"
          >
            <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold">
              {item.metadata?.name || "Conversa"}
            </span>
            {item.created_date ? (
              <span className="num text-[11px] text-ink-muted">
                {new Date(item.created_date).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
              </span>
            ) : null}
            <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          </Link>
        ))}
      </GlassCard>
    </section>
  );
}