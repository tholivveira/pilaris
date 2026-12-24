import { useCallback, useEffect } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";

/** Leitura em tela cheia: fica na URL (?foco=true) para continuar ativa entre as aulas. */
export const useIsFocusMode = () =>
  useRouterState({
    select: ({ location }) => location.pathname.startsWith("/cursos/") && location.search.foco === true,
  });

export function useFocusMode() {
  const active = useIsFocusMode();
  const navigate = useNavigate();

  const setActive = useCallback(
    (value) => navigate({ to: ".", search: value ? { foco: true } : {}, replace: true, resetScroll: false }),
    [navigate],
  );

  const enter = () => {
    // Nem todo navegador permite a tela cheia do sistema; a navegação some de qualquer forma.
    document.documentElement.requestFullscreen?.().catch(() => {});
    setActive(true);
  };
  const exit = useCallback(() => setActive(false), [setActive]);

  useEffect(() => {
    if (!active) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") exit();
    };
    const onFullscreen = () => {
      if (!document.fullscreenElement) exit();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFullscreen);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [active, exit]);

  return { active, enter, exit };
}