#!/usr/bin/env node
// Renderuje PNG z SVG (lista w generators/manifest.mjs) do icons/png/. Uruchamia go CI po `node generate.mjs`,
// żeby pliki były zawsze z tego samego środowiska; lokalnie: pnpm install && pnpm build.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import { pngTargets } from "../generators/manifest.mjs";

const ICONS = join(dirname(fileURLToPath(import.meta.url)), "..", "icons");
const t0 = performance.now();

rmSync(join(ICONS, "png"), { recursive: true, force: true });
const targets = pngTargets();
for (const { svg, png, size } of targets) {
  const source = readFileSync(join(ICONS, svg), "utf8");
  const image = new Resvg(source, { fitTo: { mode: "width", value: size }, font: { loadSystemFonts: false } }).render();
  const out = join(ICONS, png);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, image.asPng());
}

console.log(JSON.stringify({ ok: true, png: targets.length, ms: Math.round(performance.now() - t0) }));
