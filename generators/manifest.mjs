// Manifest ikon (icons/manifest.json): produkty, motywy, domyślny motyw produktu i ścieżki plików względem icons/.
// Czyta go synchronizacja ikon w MonoriseShared (@monorise-team/ui i @monorise-team/tokens) i inne repozytoria,
// więc nowe pola dopisuj, a istniejących nie zmieniaj bez podniesienia `schema`.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { brand, defaultThemes, products, themes, variants } from "./products.mjs";

/**
 * Rozmiary PNG w pikselach: 180 (ikona na ekranie iPhone'a), 512 (aplikacje, obrazy podglądu), 1024 (ikona aplikacji
 * na telefon w App Store i Google Play oraz źródło ikon aplikacji na komputer).
 */
export const pngSizes = [180, 512, 1024];

/** Ikona powiadomień Androida: 24 dp w największej gęstości ekranu (xxxhdpi). */
const notificationSize = 96;

/** Znaki marki Monorise: kafel ciemny, kafel jasny i sam znak. Baner z napisem nie ma PNG (zależy od czcionek). */
export const marks = [
  { slug: "monorise", name: "Monorise" },
  { slug: "monorise-portal", name: "Monorise Portal" },
  { slug: "monorise-toolbox", name: "Monorise Toolbox" },
];

const png = (base) => Object.fromEntries(pngSizes.map((size) => [String(size), `png/${base}-${size}.png`]));

/** Pary SVG → PNG renderowane przez scripts/png.mjs (ścieżki względem icons/). */
export function pngTargets() {
  const targets = [];
  for (const pr of products) {
    const base = `products/${pr.slug}/${pr.slug}-brand`;
    for (const size of pngSizes) targets.push({ svg: `${base}.svg`, png: `png/${base}-${size}.png`, size });
    for (const name of ["app", "app-foreground"]) {
      const app = `products/${pr.slug}/${pr.slug}-${name}`;
      targets.push({ svg: `${app}.svg`, png: `png/${app}-1024.png`, size: 1024 });
    }
    const notification = `products/${pr.slug}/${pr.slug}-app-notification`;
    targets.push({ svg: `${notification}.svg`, png: `png/${notification}-${notificationSize}.png`, size: notificationSize });
  }
  for (const mark of marks) {
    for (const suffix of ["", "-light"]) {
      const base = `monorise/${mark.slug}${suffix}`;
      for (const size of pngSizes) targets.push({ svg: `${base}.svg`, png: `png/${base}-${size}.png`, size });
    }
  }
  return targets;
}

export function buildManifest() {
  return {
    $comment:
      "Generowane przez generators/manifest.mjs, nie edytuj ręcznie. Ścieżki są względem katalogu icons/. Domyślny motyw produktu zmieniasz w generators/products.mjs (defaultThemes).",
    schema: 1,
    themes: Object.fromEntries(
      Object.entries(themes).map(([name, { label, ...colors }]) => [name, { label, colors }]),
    ),
    variants,
    products: products.map((pr) => ({
      slug: pr.slug,
      name: pr.name,
      letter: pr.letter,
      description: pr.desc,
      defaultTheme: defaultThemes[pr.slug],
      icons: Object.fromEntries(variants.map((v) => [v, `products/${pr.slug}/${pr.slug}-${v}.svg`])),
      png: png(`products/${pr.slug}/${pr.slug}-brand`),
      app: {
        backgroundColor: brand[pr.slug].dd,
        icon: `products/${pr.slug}/${pr.slug}-app.svg`,
        foreground: `products/${pr.slug}/${pr.slug}-app-foreground.svg`,
        notification: `products/${pr.slug}/${pr.slug}-app-notification.svg`,
        png: {
          icon: `png/products/${pr.slug}/${pr.slug}-app-1024.png`,
          foreground: `png/products/${pr.slug}/${pr.slug}-app-foreground-1024.png`,
          notification: `png/products/${pr.slug}/${pr.slug}-app-notification-${notificationSize}.png`,
        },
      },
    })),
    marks: marks.map((mark) => ({
      slug: mark.slug,
      name: mark.name,
      icons: {
        dark: `monorise/${mark.slug}.svg`,
        light: `monorise/${mark.slug}-light.svg`,
        mark: `monorise/${mark.slug}-mark.svg`,
      },
      png: { dark: png(`monorise/${mark.slug}`), light: png(`monorise/${mark.slug}-light`) },
    })),
    wordmark: { dark: "monorise/monorise-wordmark.svg", light: "monorise/monorise-wordmark-light.svg" },
  };
}

export function generateManifest(assetsRoot) {
  const dir = join(assetsRoot, "icons");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "manifest.json"), `${JSON.stringify(buildManifest(), null, 2)}\n`);
  return 1;
}
