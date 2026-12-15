// Tapety motywów (wallpapers/): dolina z księżycem w kolorach każdego motywu.
// Oryginały (mono, moonlight, amethyst, emerald) to gotowe zdjęcia z aven-mail; pozostałe motywy generator
// liczy ze zdjęcia Moonlight: chłodne barwy (150–270°, z łagodnym przejściem 25°) dostają odcień motywu
// i niższe nasycenie oraz jasność, ciepłe chmury zostają. Podglądy w wallpapers/previews/ są dla stron.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { themes } from "./products.mjs";

// Każdy motyw z generators/products.mjs musi mieć tapetę (sprawdza to scripts/check.mjs).
export const wallpapers = {
  mono: { origin: "original" },
  moonlight: { origin: "original" },
  amethyst: { origin: "original" },
  emerald: { origin: "original" },
  ruby: { origin: "recolor", from: "moonlight", hue: 347, saturation: 0.78, value: 0.9 },
  gold: { origin: "recolor", from: "moonlight", hue: 38, saturation: 0.8, value: 0.92 },
};

const JPEG = { quality: 86, progressive: true, mozjpeg: true };
const PREVIEW_WIDTH = 960;
const PREVIEW_JPEG = { quality: 78, progressive: true, mozjpeg: true };

// HSV jak w matplotlib (h, s, v w 0..1), żeby wynik zgadzał się z pierwszymi tapetami ruby i gold.
function recolor(data, { hue, saturation, value }) {
  const out = Buffer.alloc(data.length);
  const th = hue / 360;
  for (let i = 0; i < data.length; i += 3) {
    const r = data[i] / 255;
    const g = data[i + 1] / 255;
    const b = data[i + 2] / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;
    let h = 0;
    if (delta > 0) {
      if (max === r) h = ((g - b) / delta) % 6;
      else if (max === g) h = (b - r) / delta + 2;
      else h = (r - g) / delta + 4;
      h /= 6;
      if (h < 0) h += 1;
    }
    const s = max > 0 ? delta / max : 0;
    const deg = h * 360;
    const w = Math.min(1, Math.max(0, Math.min(deg - 125, 295 - deg) / 25));
    let nr = r;
    let ng = g;
    let nb = b;
    if (w > 0) {
      const ns = s * saturation;
      const nv = max * value;
      const k = th * 6;
      const sector = Math.floor(k) % 6;
      const f = k - Math.floor(k);
      const p = nv * (1 - ns);
      const q = nv * (1 - ns * f);
      const t = nv * (1 - ns * (1 - f));
      const [tr, tg, tb] = [
        [nv, t, p],
        [q, nv, p],
        [p, nv, t],
        [p, q, nv],
        [t, p, nv],
        [nv, p, q],
      ][sector];
      nr = r * (1 - w) + tr * w;
      ng = g * (1 - w) + tg * w;
      nb = b * (1 - w) + tb * w;
    }
    out[i] = Math.round(Math.min(1, Math.max(0, nr)) * 255);
    out[i + 1] = Math.round(Math.min(1, Math.max(0, ng)) * 255);
    out[i + 2] = Math.round(Math.min(1, Math.max(0, nb)) * 255);
  }
  return out;
}

export async function generateWallpapers(assetsRoot) {
  const dir = join(assetsRoot, "wallpapers");
  const previews = join(dir, "previews");
  rmSync(previews, { recursive: true, force: true });
  mkdirSync(previews, { recursive: true });

  const entries = {};
  let size;
  for (const [theme, spec] of Object.entries(wallpapers)) {
    const file = join(dir, `${theme}.jpg`);
    if (spec.origin === "recolor") {
      const { data, info } = await sharp(readFileSync(join(dir, `${spec.from}.jpg`)))
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      const pixels = recolor(data, spec);
      writeFileSync(
        file,
        await sharp(pixels, { raw: { width: info.width, height: info.height, channels: 3 } })
          .jpeg(JPEG)
          .toBuffer(),
      );
    }
    const meta = await sharp(file).metadata();
    size ??= { width: meta.width, height: meta.height };
    writeFileSync(
      join(previews, `${theme}.jpg`),
      await sharp(file).resize({ width: PREVIEW_WIDTH }).jpeg(PREVIEW_JPEG).toBuffer(),
    );
    const { origin, ...params } = spec;
    entries[theme] = {
      label: themes[theme]?.label ?? theme,
      file: `${theme}.jpg`,
      preview: `previews/${theme}.jpg`,
      width: meta.width,
      height: meta.height,
      origin,
      ...(origin === "recolor" ? { recolor: params } : {}),
    };
  }

  const manifest = {
    $comment:
      "Wygenerowane przez generators/wallpapers.mjs (pnpm generate). Czyta je synchronizacja zasobów w MonoriseShared: nowe pola dopisuj, zmiana istniejących albo ścieżek wymaga podniesienia schema.",
    schema: 1,
    size,
    wallpapers: entries,
  };
  writeFileSync(join(dir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  return Object.keys(wallpapers).length * 2 + 1;
}
