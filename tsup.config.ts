import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { defineConfig } from "tsup";

const CSS_FILES = ["tokens.css", "products.css"];
const USE_CLIENT = '"use client";\n';

export default defineConfig({
  // index  → client components (gets "use client")
  // server → pure helpers safe in React Server Components (no directive)
  entry: { index: "src/index.ts", server: "src/server.ts" },
  format: ["esm"],
  dts: true,
  clean: true,
  // No shared chunks: a chunk imported by both entries would otherwise lose the client directive.
  splitting: false,
  sourcemap: false,
  treeshake: true,
  target: "es2022",
  external: ["react", "react-dom", "react/jsx-runtime", "next", "i18next", "react-i18next"],
  async onSuccess() {
    // The bundler strips module-level directives, so add "use client" back to the client entry only.
    const entry = "dist/index.js";
    const code = readFileSync(entry, "utf8");
    if (!code.startsWith(USE_CLIENT)) writeFileSync(entry, USE_CLIENT + code);

    mkdirSync("dist/locales", { recursive: true });
    for (const file of CSS_FILES) copyFileSync(`src/styles/${file}`, `dist/${file}`);
    // Raw kit messages, for products that want to merge them into their own i18n setup.
    for (const lng of ["en", "ar"]) copyFileSync(`src/i18n/locales/${lng}.json`, `dist/locales/${lng}.json`);
  },
});
