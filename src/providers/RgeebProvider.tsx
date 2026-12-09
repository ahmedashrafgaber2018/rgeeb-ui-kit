import type { i18n as I18nInstance } from "i18next";
import * as React from "react";
import { I18nextProvider } from "react-i18next";
import type { ProductId } from "../components/brand/Logo";
import { Toaster } from "../components/ui/sonner";
import { TooltipProvider } from "../components/ui/tooltip";
import { ThemeProvider } from "../theme/ThemeProvider";

export interface RgeebProviderProps {
  /** Instance from `createI18n()`. */
  i18n: I18nInstance;
  /** Sets `data-product` on <html> so the product accent applies everywhere (portals included). */
  product?: ProductId;
  themeStorageKey?: string;
  /** Render the sonner <Toaster />. Default true. */
  toaster?: boolean;
  children: React.ReactNode;
}

/**
 * One wrapper for everything the kit needs: theme, i18n, tooltips, toasts and product accent.
 *
 *   <RgeebProvider i18n={i18n} product="doork">{children}</RgeebProvider>
 */
export function RgeebProvider({ i18n, product = "core", themeStorageKey, toaster = true, children }: RgeebProviderProps) {
  React.useEffect(() => {
    const root = document.documentElement;
    if (product === "core") root.removeAttribute("data-product");
    else root.dataset.product = product;
  }, [product]);

  const dir = i18n.dir(i18n.resolvedLanguage || i18n.language);

  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider storageKey={themeStorageKey}>
        <TooltipProvider delayDuration={200}>
          {children}
          {toaster && <Toaster position={dir === "rtl" ? "top-left" : "top-right"} dir={dir} richColors />}
        </TooltipProvider>
      </ThemeProvider>
    </I18nextProvider>
  );
}
