export const RGEEB_UI_VERSION = "0.1.0";

// Utilities
export { cn } from "./lib/cn";
export * from "./lib/string";
export * from "./lib/format";
export * from "./lib/date";

// Theme
export {
  ThemeProvider,
  useTheme,
  applyTheme,
  readAppliedTheme,
  getThemeInitScript,
  THEME_STORAGE_KEY,
} from "./theme/ThemeProvider";
export type { Theme, ThemePreference, ThemeContextValue, ThemeProviderProps } from "./theme/ThemeProvider";
