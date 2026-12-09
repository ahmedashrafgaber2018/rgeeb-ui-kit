import { useTranslation } from "react-i18next";
import { getDirection, isRtlLanguage } from "./createI18n";

/** Reactive: true when the active language is Arabic (RTL). */
export function useIsAr(): boolean {
  const { i18n } = useTranslation();
  return isRtlLanguage(i18n.resolvedLanguage || i18n.language);
}

/** Reactive: "rtl" | "ltr" for the active language. */
export function useDirection(): "rtl" | "ltr" {
  const { i18n } = useTranslation();
  return getDirection(i18n.resolvedLanguage || i18n.language);
}
