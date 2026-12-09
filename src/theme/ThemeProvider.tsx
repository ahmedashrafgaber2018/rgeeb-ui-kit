import * as React from "react";

export type Theme = "light" | "dark";
export type ThemePreference = Theme | "system";

export interface ThemeContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggle: () => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

/** Default storage key. Products may pass their own (e.g. "doork.theme"). */
export const THEME_STORAGE_KEY = "rgeeb.theme";

export function readAppliedTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

/**
 * Applies the theme to <html> and persists it in localStorage + a cookie
 * (the cookie lets a Next.js server render the right class on first paint).
 */
export function applyTheme(theme: Theme, storageKey: string = THEME_STORAGE_KEY) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  try {
    window.localStorage.setItem(storageKey, theme);
  } catch {
    /* storage disabled */
  }
  document.cookie = `${storageKey}=${theme}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * Inline script for <head> that applies the stored theme before first paint (no flash).
 * Usage (Next.js): <script dangerouslySetInnerHTML={{ __html: getThemeInitScript() }} />
 */
export function getThemeInitScript({
  storageKey = THEME_STORAGE_KEY,
  defaultTheme = "system",
}: { storageKey?: string; defaultTheme?: ThemePreference } = {}): string {
  return `(function(){try{var s=localStorage.getItem(${JSON.stringify(storageKey)});var d=${JSON.stringify(
    defaultTheme,
  )};var dark=s?s==="dark":d==="system"?window.matchMedia("(prefers-color-scheme: dark)").matches:d==="dark";var r=document.documentElement;r.classList.toggle("dark",dark);r.style.colorScheme=dark?"dark":"light";}catch(e){}})();`;
}

export interface ThemeProviderProps {
  children: React.ReactNode;
  /** localStorage + cookie key. Default: "rgeeb.theme". */
  storageKey?: string;
  /** Used only when nothing is applied on <html> yet (e.g. in tests). */
  defaultTheme?: Theme;
}

export function ThemeProvider({ children, storageKey = THEME_STORAGE_KEY, defaultTheme }: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<Theme>(() => {
    const applied = readAppliedTheme();
    return applied === "light" && defaultTheme ? defaultTheme : applied;
  });

  const setTheme = React.useCallback(
    (t: Theme) => {
      setThemeState(t);
      applyTheme(t, storageKey);
    },
    [storageKey],
  );

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      theme,
      setTheme,
      toggle: () => setTheme(theme === "dark" ? "light" : "dark"),
    }),
    [theme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
