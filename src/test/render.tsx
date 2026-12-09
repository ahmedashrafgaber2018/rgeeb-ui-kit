import { render, type RenderOptions } from "@testing-library/react";
import type { ReactElement } from "react";
import { createI18n, type Language } from "../i18n/createI18n";
import { RgeebProvider } from "../providers/RgeebProvider";

/** Renders inside the kit providers with a fresh i18n instance. */
export function renderWithKit(ui: ReactElement, { lng = "en", ...options }: { lng?: Language } & RenderOptions = {}) {
  const i18n = createI18n({ lng, storageKey: "test.language" });
  const result = render(
    <RgeebProvider i18n={i18n} toaster={false}>
      {ui}
    </RgeebProvider>,
    options,
  );
  return { ...result, i18n };
}
