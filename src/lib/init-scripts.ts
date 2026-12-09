/**
 * Server-safe helpers (no React, no "use client"): call them from Next.js server components / layouts.
 * Re-exported from the main entry too, for client code.
 */

export const THEME_STORAGE_KEY = "rgeeb.theme";
export const LANGUAGE_STORAGE_KEY = "rgeeb.language";

export type ThemePreference = "light" | "dark" | "system";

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

/**
 * Inline script for <head> that sets lang/dir before first paint (no layout flip on load).
 * Usage (Next.js): <script dangerouslySetInnerHTML={{ __html: getLanguageInitScript() }} />
 */
export function getLanguageInitScript({
  storageKey = LANGUAGE_STORAGE_KEY,
  fallback = "en",
}: { storageKey?: string; fallback?: "en" | "ar" } = {}): string {
  return `(function(){try{var l=localStorage.getItem(${JSON.stringify(storageKey)})||${JSON.stringify(
    fallback,
  )};l=l.slice(0,2);var r=document.documentElement;r.lang=l;r.dir=l==="ar"?"rtl":"ltr";}catch(e){}})();`;
}

export function isRtlLanguage(lng?: string | null): boolean {
  return !!lng && lng.toLowerCase().startsWith("ar");
}

export function getDirection(lng?: string | null): "rtl" | "ltr" {
  return isRtlLanguage(lng) ? "rtl" : "ltr";
}
