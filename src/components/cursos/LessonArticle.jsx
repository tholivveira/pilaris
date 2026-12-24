import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

export default function LessonArticle({ content, large = false }) {
  return (
    <div className={cn("lesson-prose", large && "lesson-prose-large")}>
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}