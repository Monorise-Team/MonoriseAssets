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

// Zwykły koder libjpeg-turbo (całkowite DCT) zamiast trybu mozjpeg: jego trellis liczy na liczbach
// zmiennoprzecinkowych i daje inne bajty na Macu (ARM) i w CI (x86), więc CI dopisywałby różnice.
const JPEG = { quality: 86, progressive: true, optimiseCoding: true, mozjpeg: false };
const PREVIEW_WIDTH = 960;
const PREVIEW_JPEG = { quality: 78, progressive: true, optimiseCoding: true, mozjpeg: false };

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

// Wagi uśredniania obszaru dla jednej osi: piksel wyjściowy j obejmuje [j·n/m, (j+1)·n/m) pikseli wejściowych.
// W jednostkach 1/m wszystko jest całkowite, więc wynik nie zależy od procesora (sharp.resize liczy SIMD
// i na Macu daje inne bajty niż w CI na Linuksie).
function areaWeights(n, m) {
  const spans = [];
  for (let j = 0; j < m; j++) {
    const from = j * n;
    const to = from + n;
    const taps = [];
    for (let i = Math.floor(from / m); i * m < to; i++) {
      const overlap = Math.min(to, (i + 1) * m) - Math.max(from, i * m);
      if (overlap > 0) taps.push([i, overlap]);
    }
    spans.push(taps);
  }
  return spans;
}

// Zmniejsza obraz RGB uśrednianiem obszaru na liczbach całkowitych (deterministycznie na każdej platformie).
function downscale(data, width, height, outWidth) {
  const outHeight = Math.round((height * outWidth) / width);
  const xs = areaWeights(width, outWidth);
  const ys = areaWeights(height, outHeight);
  const rows = new Float64Array(height * outWidth * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < outWidth; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (const [i, w] of xs[x]) {
        const k = (y * width + i) * 3;
        r += data[k] * w;
        g += data[k + 1] * w;
        b += data[k + 2] * w;
      }
      const o = (y * outWidth + x) * 3;
      rows[o] = r;
      rows[o + 1] = g;
      rows[o + 2] = b;
    }
  }
  const total = width * height;
  const out = Buffer.alloc(outWidth * outHeight * 3);
  for (let y = 0; y < outHeight; y++) {
    for (let x = 0; x < outWidth; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (const [j, w] of ys[y]) {
        const k = (j * outWidth + x) * 3;
        r += rows[k] * w;
        g += rows[k + 1] * w;
        b += rows[k + 2] * w;
      }
      const o = (y * outWidth + x) * 3;
      out[o] = Math.floor((2 * r + total) / (2 * total));
      out[o + 1] = Math.floor((2 * g + total) / (2 * total));
      out[o + 2] = Math.floor((2 * b + total) / (2 * total));
    }
  }
  return { data: out, width: outWidth, height: outHeight };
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
    const { data: full, info: meta } = await sharp(readFileSync(file))
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    size ??= { width: meta.width, height: meta.height };
    const small = downscale(full, meta.width, meta.height, PREVIEW_WIDTH);
    writeFileSync(
      join(previews, `${theme}.jpg`),
      await sharp(small.data, { raw: { width: small.width, height: small.height, channels: 3 } })
        .jpeg(PREVIEW_JPEG)
        .toBuffer(),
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
