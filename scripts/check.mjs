#!/usr/bin/env node
// Sprawdza manifesty zasobów: icons/manifest.json (każdy plik istnieje, każdy produkt ma domyślny motyw z listy
// motywów) i wallpapers/manifest.json (każdy motyw ma tapetę i podgląd). Z flagą --png sprawdza też PNG ikon
// (po scripts/png.mjs).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ICONS = join(ROOT, "icons");
const WALLPAPERS = join(ROOT, "wallpapers");
const withPng = process.argv.includes("--png");
const manifest = JSON.parse(readFileSync(join(ICONS, "manifest.json"), "utf8"));
const wallpapers = JSON.parse(readFileSync(join(WALLPAPERS, "manifest.json"), "utf8"));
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

for (const theme of Object.keys(manifest.themes)) {
  const entry = wallpapers.wallpapers?.[theme];
  if (!entry) {
    problems.push(`motyw ${theme} nie ma tapety w wallpapers/manifest.json`);
    continue;
  }
  for (const file of [entry.file, entry.preview]) {
    if (!existsSync(join(WALLPAPERS, file))) problems.push(`brak pliku wallpapers/${file}`);
  }
}
for (const theme of Object.keys(wallpapers.wallpapers ?? {})) {
  if (!manifest.themes[theme]) problems.push(`tapeta ${theme} nie ma motywu w icons/manifest.json`);
}

if (problems.length) {
  console.error(`Manifesty zasobów mają błędy:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(
  `Manifesty w porządku: ${manifest.products.length} produktów, ${manifest.marks.length} znaki, ${paths.length} plików ikon, ${Object.keys(wallpapers.wallpapers).length} tapet`,
);
