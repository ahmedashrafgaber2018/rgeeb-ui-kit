import type { Decorator, Preview } from "@storybook/react-vite";
import { useEffect, type ReactNode } from "react";
import "./preview.css";

type Locale = "en" | "ar";
type ThemeName = "light" | "dark";
type Product = "core" | "voice" | "doork" | "office";

/** Applies locale direction, theme class and product accent to <html>, like a product app would. */
function RgeebShell({
  locale,
  theme,
  product,
  children,
}: {
  locale: Locale;
  theme: ThemeName;
  product: Product;
  children: ReactNode;
}) {
  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = locale === "ar" ? "rtl" : "ltr";
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
    if (product === "core") root.removeAttribute("data-product");
    else root.dataset.product = product;
  }, [locale, theme, product]);

  return <div className="bg-background text-foreground min-h-screen p-6 font-sans">{children}</div>;
}

const withRgeebShell: Decorator = (Story, context) => (
  <RgeebShell
    locale={context.globals.locale as Locale}
    theme={context.globals.theme as ThemeName}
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
