import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { defineConfig } from "tsup";

const CSS_FILES = ["tokens.css", "products.css"];
const USE_CLIENT = '"use client";\n';

export default defineConfig({
  entry: { index: "src/index.ts" },
  format: ["esm"],
  dts: true,
  clean: true,
  sourcemap: false,
  treeshake: true,
  target: "es2022",
  external: ["react", "react-dom", "react/jsx-runtime", "next", "i18next", "react-i18next"],
  async onSuccess() {
    // The bundler strips module-level directives, so add "use client" back after bundling.
    // Every export is a client component (hooks, context, Radix), so the whole entry is client-only.
    const entry = "dist/index.js";
    const code = readFileSync(entry, "utf8");
    if (!code.startsWith(USE_CLIENT)) writeFileSync(entry, USE_CLIENT + code);

    mkdirSync("dist", { recursive: true });
    for (const file of CSS_FILES) copyFileSync(`src/styles/${file}`, `dist/${file}`);
  },
});
