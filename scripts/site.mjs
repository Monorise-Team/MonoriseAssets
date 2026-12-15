#!/usr/bin/env node
// Składa stronę podglądu zasobów do wskazanego katalogu: index.html, pages/, icons/ i wallpapers/.
// Używa jej workflow „Pages” w Monorise-Team/monorise-team.github.io (podgląd pod /monorise-assets/),
// lokalnie: pnpm site (katalog _site/). Bez zależności, bo działa na świeżym checkoutcie.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = process.argv[2];
if (!target) {
  console.error("Użycie: node scripts/site.mjs <katalog docelowy>");
  process.exit(1);
}
const out = resolve(target);
const entries = ["index.html", "pages", "icons", "wallpapers"];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const entry of entries) {
  const source = join(ROOT, entry);
  if (!existsSync(source)) {
    console.error(`Brak ${entry}: najpierw pnpm generate.`);
    process.exit(1);
  }
  cpSync(source, join(out, entry), { recursive: true });
}
writeFileSync(join(out, ".nojekyll"), "");
console.log(`Podgląd zasobów złożony w ${out}`);
