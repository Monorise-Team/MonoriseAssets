#!/usr/bin/env node
// Główny generator wszystkich zasobów w Assets/.
// Uruchom: node generate.mjs
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { generateMonorise } from "./generators/monorise.mjs";
import { generateProducts } from "./generators/products.mjs";
import { generatePages } from "./generators/pages.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const t0 = performance.now();

const monoriseCount = generateMonorise(ROOT);
const productsCount = generateProducts(ROOT);
const pagesCount = generatePages(ROOT);
const total = monoriseCount + productsCount + pagesCount;
const ms = Math.round(performance.now() - t0);

console.log(
  JSON.stringify({
    ok: true,
    monorise: monoriseCount,
    products: productsCount,
    pages: pagesCount,
    files: total,
    ms,
  }),
);
