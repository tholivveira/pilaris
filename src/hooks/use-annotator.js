import { useEffect, useState } from "react";

const NAME = "pilaris-nota";

/** Localiza o trecho no texto do artigo, mesmo quando ele atravessa parágrafos ou negritos. */
function findRange(root, quote) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  let text = "";
  while (walker.nextNode()) {
    nodes.push({ node: walker.currentNode, start: text.length });
    text += walker.currentNode.data;
  }
  const from = text.indexOf(quote);
  if (from < 0) return null;
  const locate = (position) => nodes.findLast(({ start }) => start <= position);
  const first = locate(from);
  const last = locate(from + quote.length - 1);
  const range = document.createRange();
  range.setStart(first.node, from - first.start);
  range.setEnd(last.node, from + quote.length - last.start);
  return range;
}

/** Captura o trecho selecionado enquanto `active` e realça no texto os trechos já anotados. */
export function useAnnotator(ref, active, notes) {
  const [quote, setQuote] = useState("");

  useEffect(() => {
    if (!active) return undefined;
    const onSelect = () => {
      const selection = document.getSelection();
      if (!selection?.rangeCount || selection.isCollapsed) return;
      const range = selection.getRangeAt(0);
      if (!ref.current?.contains(range.commonAncestorContainer)) return;
      const text = range.toString().trim();
      if (text) setQuote(text.slice(0, 1500));
    };
    document.addEventListener("selectionchange", onSelect);
    return () => {
      document.removeEventListener("selectionchange", onSelect);
      setQuote("");
    };
  }, [active, ref]);

  useEffect(() => {
    // Navegadores antigos não realçam, mas as anotações continuam na lista.
    const registry = window.CSS?.highlights;
    if (!registry) return undefined;
    const ranges = notes
      .filter((note) => note.quote)
      .map((note) => findRange(ref.current, note.quote))
      .filter(Boolean);
    registry.set(NAME, new window.Highlight(...ranges));
    return () => registry.delete(NAME);
  }, [notes, ref]);

  const clear = () => {
    document.getSelection()?.removeAllRanges();
    setQuote("");
  };

  return { quote, clear };
}