import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "pilaris:appearance";
const DEFAULT_PREFERENCE = { theme: "dark", glass: true, layout: "auto", focus: false };
const THEMES = ["light", "dark", "auto"];

const AppearanceContext = createContext(null);

function persist(next) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable — the session still uses the choice */
  }
}

function readStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCE;
    const parsed = JSON.parse(raw);
    return {
      theme: THEMES.includes(parsed?.theme) ? parsed.theme : DEFAULT_PREFERENCE.theme,
      glass: parsed?.glass !== false,
      layout: parsed?.layout === "wide" ? "wide" : "auto",
      focus: parsed?.focus === true,
    };
  } catch {
    return DEFAULT_PREFERENCE;
  }
}

/**
 * Tema (Claro / Escuro / Automático) + chave "Liquid Glass", salvos no aparelho.
 * Aplica `class="dark"` e `data-glass` no <html>; o CSS resolve o resto.
 */
export function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(DEFAULT_PREFERENCE);
  const [systemDark, setSystemDark] = useState(true);

  useEffect(() => {
    setPreference(readStored());
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(query.matches);
    const onChange = (event) => setSystemDark(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const resolvedTheme = preference.theme === "auto" ? (systemDark ? "dark" : "light") : preference.theme;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", resolvedTheme === "dark");
    root.dataset.glass = preference.glass ? "on" : "off";
    root.dataset.layout = preference.layout;
    root.style.colorScheme = resolvedTheme;
  }, [resolvedTheme, preference.glass, preference.layout]);

  const update = useCallback((patch) => {
    setPreference((prev) => {
      const next = { ...prev, ...patch };
      persist(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      theme: preference.theme,
      resolvedTheme,
      glass: preference.glass,
      layout: preference.layout,
      focus: preference.focus,
      setFocus: (focus) => update({ focus }),
      setTheme: (theme) => update({ theme }),
      setGlass: (glass) => update({ glass }),
      setLayout: (layout) => update({ layout }),
      toggleTheme: () => update({ theme: resolvedTheme === "dark" ? "light" : "dark" }),
    }),
    [preference.theme, preference.glass, preference.layout, preference.focus, resolvedTheme, update],
  );

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error("useAppearance precisa estar dentro de ThemeProvider");
  return context;
}