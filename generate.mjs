#!/usr/bin/env node
// Główny generator zasobów: ikony (icons/ z icons/manifest.json), tapety (wallpapers/ z wallpapers/manifest.json)
// i strony podglądu (index.html, pages/). Uruchom: node generate.mjs (PNG ikon dodaje scripts/png.mjs, w CI albo
// przez pnpm build).
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { generateMonorise } from "./generators/monorise.mjs";
import { generateProducts } from "./generators/products.mjs";
import { generateWallpapers } from "./generators/wallpapers.mjs";
import { generatePages } from "./generators/pages.mjs";
import { generateManifest } from "./generators/manifest.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const t0 = performance.now();

const monoriseCount = generateMonorise(ROOT);
const productsCount = generateProducts(ROOT);
const wallpapersCount = await generateWallpapers(ROOT);
const pagesCount = generatePages(ROOT);
const manifestCount = generateManifest(ROOT);
const total = monoriseCount + productsCount + wallpapersCount + pagesCount + manifestCount;
const ms = Math.round(performance.now() - t0);

console.log(
  JSON.stringify({
    ok: true,
    monorise: monoriseCount,
    products: productsCount,
    wallpapers: wallpapersCount,
    pages: pagesCount,
    files: total,
    ms,
  }),
);
