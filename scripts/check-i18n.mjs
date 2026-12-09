#!/usr/bin/env node
// Fails when en.json and ar.json under src/i18n/locales do not have the same keys.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("../src/i18n/locales/", import.meta.url));
const files = { en: `${dir}en.json`, ar: `${dir}ar.json` };

if (!existsSync(files.en) || !existsSync(files.ar)) {
  console.log("i18n:check: no locale files yet, skipping.");
  process.exit(0);
}

function flatten(obj, prefix = "", out = new Map()) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) flatten(value, path, out);
    else out.set(path, value);
  }
  return out;
}

const en = flatten(JSON.parse(readFileSync(files.en, "utf8")));
const ar = flatten(JSON.parse(readFileSync(files.ar, "utf8")));

const missingInAr = [...en.keys()].filter((k) => !ar.has(k));
const missingInEn = [...ar.keys()].filter((k) => !en.has(k));
const emptyAr = [...ar.entries()].filter(([, v]) => v === "").map(([k]) => k);

// Every literal t("key") used in components must exist (tests and stories are skipped).
const srcDir = fileURLToPath(new URL("../src/", import.meta.url));
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return walk(p);
    return /\.tsx?$/.test(name) && !/\.(test|stories)\.tsx?$/.test(name) ? [p] : [];
  });
}
const used = new Set();
for (const file of walk(srcDir)) {
  for (const m of readFileSync(file, "utf8").matchAll(/\bt\(\s*"([a-zA-Z0-9_.]+)"/g)) used.add(m[1]);
}
const unknown = [...used].filter((k) => !en.has(k));

const problems = [
  ...unknown.map((k) => `used in src but missing in en.json: ${k}`),
  ...missingInAr.map((k) => `missing in ar.json: ${k}`),
  ...missingInEn.map((k) => `missing in en.json: ${k}`),
  ...emptyAr.map((k) => `empty in ar.json: ${k}`),
];

if (problems.length) {
  console.error(`i18n:check failed (${problems.length}):\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`i18n:check passed (${en.size} keys).`);
