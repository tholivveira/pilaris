import { useRef } from "react";
import LessonArticle from "@/components/cursos/LessonArticle";
import AnnotatorBar from "@/components/notas/AnnotatorBar";
import { useAnnotator } from "@/hooks/use-annotator";
import { useNoteActions } from "@/hooks/use-notes";

/** Texto da aula com os trechos anotados realçados. */
export default function AnnotatedArticle({ content, large, active, notes, source }) {
  const ref = useRef(null);
  const { quote, clear } = useAnnotator(ref, active, notes);
  const { create } = useNoteActions();

  return (
    <>
      <div ref={ref}>
        <LessonArticle content={content} large={large} />
      </div>
      {active ? (
        <AnnotatorBar
          quote={quote}
          saving={create.isPending}
          low={large}
          onClear={clear}
          onSave={(text, close) => create.mutate({ ...source, quote, text }, { onSuccess: close })}
        />
      ) : null}
    </>
  );
}