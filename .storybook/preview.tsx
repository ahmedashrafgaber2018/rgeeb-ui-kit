import type { Decorator, Preview } from "@storybook/react-vite";
import { useEffect, useState, type ReactNode } from "react";
import { createI18n, type Language } from "../src/i18n/createI18n";
import { RgeebProvider } from "../src/providers/RgeebProvider";
import { applyTheme, type Theme } from "../src/theme/ThemeProvider";
import "./preview.css";

type Product = "core" | "voice" | "doork" | "office";

const i18n = createI18n({ lng: "en", storageKey: "storybook.language", detection: "immediate" });

/** Mirrors the toolbar into the real kit providers, the same way a product app is wired. */
function RgeebShell({
  locale,
  theme,
  product,
  children,
}: {
  locale: Language;
  theme: Theme;
  product: Product;
  children: ReactNode;
}) {
  const [, rerender] = useState(0);

  useEffect(() => {
    void i18n.changeLanguage(locale).then(() => rerender((n) => n + 1));
  }, [locale]);

  // Applied during render (not in an effect) so ThemeProvider's mount effect already sees it.
  if (typeof document !== "undefined") applyTheme(theme, "storybook.theme");

  return (
    // key={theme} remounts ThemeProvider so useTheme() picks up the toolbar value
    <RgeebProvider key={theme} i18n={i18n} product={product} themeStorageKey="storybook.theme">
      <div className="bg-background text-foreground min-h-screen p-6 font-sans">{children}</div>
    </RgeebProvider>
  );
}

const withRgeebShell: Decorator = (Story, context) => (
  <RgeebShell
    locale={context.globals.locale as Language}
    theme={context.globals.theme as Theme}
    product={context.globals.product as Product}
  >
    <Story />
  </RgeebShell>
);

const preview: Preview = {
  globalTypes: {
    locale: {
      description: "Language",
      toolbar: {
        title: "Language",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "ar", title: "العربية" },
        ],
        dynamicTitle: true,
      },
    },
    theme: {
      description: "Theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
    product: {
      description: "Product accent",
      toolbar: {
        title: "Product",
        icon: "paintbrush",
        items: [
          { value: "core", title: "Rgeeb (core)" },
          { value: "voice", title: "Voice" },
          { value: "doork", title: "Doork" },
          { value: "office", title: "Office" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { locale: "en", theme: "light", product: "core" },
  decorators: [withRgeebShell],
  parameters: {
    layout: "fullscreen",
    controls: { matchers: { color: /(background|color)$/i } },
  },
};

export default preview;
