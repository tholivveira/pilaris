import ReactMarkdown from "react-markdown";

export default function LessonArticle({ content }) {
  return (
    <div className="lesson-prose">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}