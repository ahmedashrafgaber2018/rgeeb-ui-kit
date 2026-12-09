import i18next, { type i18n as I18nInstance, type Resource } from "i18next";
import { initReactI18next } from "react-i18next";
import ar from "./locales/ar.json";
import en from "./locales/en.json";

export const SUPPORTED_LANGUAGES = ["en", "ar"] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

/** Default localStorage + cookie key. Products may pass their own (e.g. "doork.language"). */
export const LANGUAGE_STORAGE_KEY = "rgeeb.language";

/** Messages that ship with the kit (`common.*`, `auth.*`, `products.*`). */
export const kitMessages = { en, ar } as const;

type Messages = Record<string, unknown>;

function isPlainObject(v: unknown): v is Messages {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

/** Deep-merges `override` onto `base` without mutating either. Product messages win over kit messages. */
export function mergeMessages(base: Messages, override: Messages = {}): Messages {
  const out: Messages = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const current = out[key];
    out[key] = isPlainObject(current) && isPlainObject(value) ? mergeMessages(current, value) : value;
  }
  return out;
}

export function isRtlLanguage(lng?: string | null): boolean {
  return !!lng && lng.toLowerCase().startsWith("ar");
}

export function getDirection(lng?: string | null): "rtl" | "ltr" {
  return isRtlLanguage(lng) ? "rtl" : "ltr";
}

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name.replace(/[.$?*|{}()[\]\\/+^]/g, "\\$&")}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : undefined;
}

/** Reads the saved language: localStorage → cookie → <html lang> → fallback. */
export function readStoredLanguage(storageKey = LANGUAGE_STORAGE_KEY, fallback: Language = "en"): Language {
  if (typeof window === "undefined") return fallback;
  let value: string | null | undefined;
  try {
    value = window.localStorage.getItem(storageKey);
  } catch {
    /* storage disabled */
  }
  value ||= readCookie(storageKey) || document.documentElement.lang;
  const base = value?.slice(0, 2).toLowerCase();
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(base ?? "") ? (base as Language) : fallback;
}

/** Sets `lang` + `dir` on <html> and persists the choice in localStorage + a cookie (for SSR). */
export function applyLanguage(lng: string, storageKey = LANGUAGE_STORAGE_KEY) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.lang = lng;
  root.dir = getDirection(lng);
  try {
    window.localStorage.setItem(storageKey, lng);
  } catch {
    /* storage disabled */
  }
  document.cookie = `${storageKey}=${lng}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * Inline script for <head> that sets lang/dir before first paint (no layout flip on load).
 * Usage (Next.js): <script dangerouslySetInnerHTML={{ __html: getLanguageInitScript() }} />
 */
export function getLanguageInitScript({
  storageKey = LANGUAGE_STORAGE_KEY,
  fallback = "en",
}: { storageKey?: string; fallback?: Language } = {}): string {
  return `(function(){try{var l=localStorage.getItem(${JSON.stringify(storageKey)})||${JSON.stringify(
    fallback,
  )};l=l.slice(0,2);var r=document.documentElement;r.lang=l;r.dir=l==="ar"?"rtl":"ltr";}catch(e){}})();`;
}

export interface CreateI18nOptions {
  /** The product's own messages, e.g. `{ en: { doork: {...} }, ar: { doork: {...} } }`. Merged over the kit's. */
  resources?: Partial<Record<Language, Messages>>;
  /** Initial language. Defaults to the stored choice, then `fallbackLng`. */
  lng?: Language;
  fallbackLng?: Language;
  storageKey?: string;
  /** Keep <html lang/dir> and storage in sync with `changeLanguage`. Default true. */
  syncDocument?: boolean;
}

/**
 * Creates a ready-to-use i18next instance with the kit's messages merged with the product's.
 * Initialization is synchronous (resources are bundled), so `t()` works on first render.
 *
 *   const i18n = createI18n({ resources: { en: doorkEn, ar: doorkAr } });
 *   <I18nextProvider i18n={i18n}>…</I18nextProvider>
 */
export function createI18n({
  resources = {},
  lng,
  fallbackLng = "en",
  storageKey = LANGUAGE_STORAGE_KEY,
  syncDocument = true,
}: CreateI18nOptions = {}): I18nInstance {
  const instance = i18next.createInstance();
  const merged: Resource = {};
  for (const l of SUPPORTED_LANGUAGES) {
    merged[l] = { translation: mergeMessages(kitMessages[l] as Messages, resources[l]) as Resource[string]["translation"] };
  }

  const initial = lng ?? readStoredLanguage(storageKey, fallbackLng);

  void instance.use(initReactI18next).init({
    resources: merged,
    lng: initial,
    fallbackLng,
    supportedLngs: [...SUPPORTED_LANGUAGES],
    interpolation: { escapeValue: false },
    initAsync: false,
    react: { useSuspense: false },
  });

  if (syncDocument) {
    applyLanguage(initial, storageKey);
    instance.on("languageChanged", (next) => applyLanguage(next, storageKey));
  }

  return instance;
}
