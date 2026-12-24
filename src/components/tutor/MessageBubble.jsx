import { Link } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import GlassCard from "@/components/glass/GlassCard";
import ToolStatus from "@/components/tutor/ToolStatus";

const LINK_CLASS = "font-semibold text-ink underline underline-offset-4";

const COMPONENTS = {
  a: ({ href = "", children }) =>
    href.startsWith("/") && !href.startsWith("//") ? (
      <Link to={href} className={LINK_CLASS}>
        {children}
      </Link>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
        {children}
      </a>
    ),
};

export default function MessageBubble({ message }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-[22px] rounded-br-[8px] bg-brand px-4 py-2.5 text-[14px] leading-relaxed text-brand-ink">
          {message.content}
        </p>
      </div>
    );
  }

  const toolCalls = message.tool_calls ?? [];
  if (!message.content && !toolCalls.length) return null;

  return (
    <div className="max-w-[94%] space-y-2">
      {toolCalls.map((toolCall, index) => (
        <ToolStatus key={toolCall.id ?? index} toolCall={toolCall} />
      ))}
      {message.content ? (
        <GlassCard className="rounded-bl-[8px] px-4 py-3.5 sm:px-5">
          <div className="lesson-prose overflow-x-auto break-words">
            <ReactMarkdown components={COMPONENTS}>{message.content}</ReactMarkdown>
          </div>
        </GlassCard>
      ) : null}
    </div>
  );
}