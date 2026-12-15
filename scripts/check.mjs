#!/usr/bin/env node
// Sprawdza icons/manifest.json: każdy plik z manifestu istnieje, każdy produkt ma domyślny motyw z listy motywów.
// Z flagą --png sprawdza też pliki PNG (po scripts/png.mjs).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ICONS = join(dirname(fileURLToPath(import.meta.url)), "..", "icons");
const withPng = process.argv.includes("--png");
const manifest = JSON.parse(readFileSync(join(ICONS, "manifest.json"), "utf8"));
const problems = [];

const paths = [];
const collect = (value, isPng) => {
  if (typeof value === "string") {
    if (!isPng || withPng) paths.push(value);
  } else if (value && typeof value === "object") {
    for (const [key, inner] of Object.entries(value)) collect(inner, isPng || key === "png");
  }
};
collect({ products: manifest.products, marks: manifest.marks, wordmark: manifest.wordmark }, false);

for (const path of paths) {
  if (/\.(svg|png)$/.test(path) && !existsSync(join(ICONS, path))) problems.push(`brak pliku icons/${path}`);
}
for (const pr of manifest.products) {
  if (!manifest.themes[pr.defaultTheme]) problems.push(`${pr.slug}: nieznany motyw domyślny ${pr.defaultTheme}`);
}

if (problems.length) {
  console.error(`Manifest ikon ma błędy:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`Manifest ikon w porządku: ${manifest.products.length} produktów, ${manifest.marks.length} znaki, ${paths.length} plików`);
