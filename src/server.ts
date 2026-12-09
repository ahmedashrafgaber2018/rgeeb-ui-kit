/**
 * `@rgeeb/ui/server` — helpers that are safe in React Server Components (no hooks, no "use client").
 *
 *   import { getThemeInitScript, getLanguageInitScript } from "@rgeeb/ui/server";
 */
export {
  getThemeInitScript,
  getLanguageInitScript,
  getDirection,
  isRtlLanguage,
  THEME_STORAGE_KEY,
  LANGUAGE_STORAGE_KEY,
} from "./lib/init-scripts";
export type { ThemePreference } from "./lib/init-scripts";
export { cn } from "./lib/cn";
export * from "./lib/format";
export * from "./lib/date";
export * from "./lib/string";
export { hasPermission } from "./permissions/match";
export type { PermissionAction } from "./permissions/match";
export {
  getPasswordStrength,
  isPasswordLongEnough,
  isValidEmail,
  MIN_PASSWORD_LENGTH,
  STRENGTH_LABEL_KEYS,
} from "./auth/validation";
export type { PasswordStrength } from "./auth/validation";
