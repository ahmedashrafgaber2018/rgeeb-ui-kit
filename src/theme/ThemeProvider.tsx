import * as React from "react";
import { getThemeInitScript, THEME_STORAGE_KEY, type ThemePreference } from "../lib/init-scripts";

export type Theme = "light" | "dark";

export interface ThemeContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggle: () => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

export { getThemeInitScript, THEME_STORAGE_KEY, type ThemePreference };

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

export interface ThemeProviderProps {
  children: React.ReactNode;
  /** localStorage + cookie key. Default: "rgeeb.theme". */
  storageKey?: string;
  /** Used only when nothing is applied on <html> yet (e.g. in tests). */
  defaultTheme?: Theme;
}

export function ThemeProvider({ children, storageKey = THEME_STORAGE_KEY, defaultTheme }: ThemeProviderProps) {
  // Start from a value the server can also render ("light"/defaultTheme) so hydration matches,
  // then pick up what the <head> init script applied to <html>.
  const [theme, setThemeState] = React.useState<Theme>(defaultTheme ?? "light");
  React.useEffect(() => {
    setThemeState(readAppliedTheme());
  }, []);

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
