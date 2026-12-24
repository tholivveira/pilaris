import { useAppearance } from "@/components/theme/ThemeProvider";
import { useActivePath } from "@/lib/navigation";

/** Onde o modo foco vale: dentro de um curso ou simulado e em todo o Laboratório. */
const inFocusArea = (pathname) =>
  /^\/laboratorio(\/|$)/.test(pathname) || (/^\/cursos\/./.test(pathname) && !/^\/cursos\/simulados\/?$/.test(pathname));

/** A escolha fica salva: ao voltar para um módulo, o foco se aplica sozinho. */
export function useFocusMode() {
  const { focus, setFocus } = useAppearance();
  const available = inFocusArea(useActivePath());

  return {
    available,
    active: available && focus,
    enter: () => setFocus(true),
    exit: () => setFocus(false),
  };
}