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

// i18n
export {
  createI18n,
  applyLanguage,
  readStoredLanguage,
  getLanguageInitScript,
  getDirection,
  isRtlLanguage,
  mergeMessages,
  kitMessages,
  SUPPORTED_LANGUAGES,
  LANGUAGE_STORAGE_KEY,
} from "./i18n/createI18n";
export type { CreateI18nOptions, Language } from "./i18n/createI18n";
export { useIsAr, useDirection } from "./i18n/hooks";

// Provider
export { RgeebProvider } from "./providers/RgeebProvider";
export type { RgeebProviderProps } from "./providers/RgeebProvider";

// Brand & switches
export { Logo, BrandMark } from "./components/brand/Logo";
export type { LogoProps, BrandMarkProps, ProductId } from "./components/brand/Logo";
export { LanguageSwitcher } from "./components/LanguageSwitcher";
export type { LanguageSwitcherProps } from "./components/LanguageSwitcher";
export { ThemeToggle } from "./components/ThemeToggle";

// UI components (shadcn/Radix, themed with Rgeeb tokens)
export * from "./components/ui/accordion";
export * from "./components/ui/alert";
export * from "./components/ui/alert-dialog";
export * from "./components/ui/avatar";
export * from "./components/ui/badge";
export * from "./components/ui/button";
export * from "./components/ui/card";
export * from "./components/ui/checkbox";
export * from "./components/ui/collapsible";
export * from "./components/ui/command";
export * from "./components/ui/dialog";
export * from "./components/ui/dropdown-menu";
export * from "./components/ui/input";
export * from "./components/ui/label";
export * from "./components/ui/popover";
export * from "./components/ui/progress";
export * from "./components/ui/select";
export * from "./components/ui/separator";
export * from "./components/ui/sheet";
export * from "./components/ui/skeleton";
export * from "./components/ui/slider";
export * from "./components/ui/sonner";
export * from "./components/ui/switch";
export * from "./components/ui/table";
export * from "./components/ui/tabs";
export * from "./components/ui/textarea";
export * from "./components/ui/tooltip";
export { toast } from "sonner";
