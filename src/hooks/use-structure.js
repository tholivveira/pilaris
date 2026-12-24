import { useCallback, useEffect, useState } from "react";
import { PRESETS } from "@/lib/frame/model";

const STORAGE_KEY = "pilaris:structure";
const start = (present) => ({ past: [], present, future: [], key: null });

function readStored() {
  try {
    const model = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return Array.isArray(model?.nodes) && Array.isArray(model?.members) ? model : null;
  } catch {
    return null;
  }
}

/** Estrutura em edição, com desfazer e refazer, compartilhada entre o editor e a simulação dinâmica. */
export function useStructure() {
  const [state, setState] = useState(() => start(PRESETS[0].create()));
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = readStored();
    if (stored) setState(start(stored));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.present));
    } catch {
      /* sem armazenamento, a estrutura vale só nesta visita */
    }
  }, [loaded, state.present]);

  /** Edições seguidas com a mesma `key` (arrastar, deslizar) viram um único passo do desfazer. */
  const change = useCallback((update, key = null) => {
    setState((prev) => {
      const present = update(prev.present);
      if (present === prev.present) return prev;
      const past = key && key === prev.key ? prev.past : [...prev.past.slice(-49), prev.present];
      return { past, present, future: [], key };
    });
  }, []);

  const undo = useCallback(() => {
    setState((prev) =>
      prev.past.length
        ? { past: prev.past.slice(0, -1), present: prev.past.at(-1), future: [prev.present, ...prev.future], key: null }
        : prev,
    );
  }, []);

  const redo = useCallback(() => {
    setState((prev) =>
      prev.future.length
        ? { past: [...prev.past, prev.present], present: prev.future[0], future: prev.future.slice(1), key: null }
        : prev,
    );
  }, []);

  return { model: state.present, change, undo, redo, canUndo: state.past.length > 0, canRedo: state.future.length > 0 };
}