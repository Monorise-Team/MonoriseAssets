// Generator ikon pakietu produktów Monorise (AvenMail, TimoTime, KivoTasks, HiraHR, FynraFinance)
// w 7 wariantach kolorystycznych: brand (domyślny motyw produktu), mono, moonlight, amethyst, emerald, ruby, gold.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const themes = {
  mono: { label: "Mono", l1: "#ffffff", l2: "#f4f4f5", m: "#52525b", d: "#52525b", dd: "#09090b" },
  moonlight: { label: "Moonlight", l1: "#ccfbf1", l2: "#2dd4bf", m: "#0e7490", d: "#0d9488", dd: "#042f2e" },
  amethyst: { label: "Amethyst", l1: "#f5d0fe", l2: "#d8b4fe", m: "#6d28d9", d: "#7c3aed", dd: "#2e1065" },
  emerald: { label: "Emerald", l1: "#dcfce7", l2: "#4ade80", m: "#047857", d: "#16a34a", dd: "#022c22" },
  ruby: { label: "Ruby", l1: "#ffe4e6", l2: "#fda4af", m: "#be123c", d: "#e11d48", dd: "#4c0519" },
  gold: { label: "Gold", l1: "#fef9c3", l2: "#fde047", m: "#c2410c", d: "#f59e0b", dd: "#451a03" },
};

// Domyślny motyw każdego produktu: kolory wariantu „brand” i motyw aplikacji, dopóki użytkownik nie wybierze innego
// (@monorise-team/tokens bierze go z icons/manifest.json). Zmiana tutaj zmienia oba.
export const defaultThemes = {
  avenmail: "moonlight",
  timotime: "gold",
  kivotasks: "ruby",
  hirahr: "amethyst",
  fynrafinance: "emerald",
};

export const brand = Object.fromEntries(Object.entries(defaultThemes).map(([slug, theme]) => [slug, themes[theme]]));

export const products = [
  { slug: "avenmail", name: "AvenMail", letter: "A", symbol: "mail", desc: "Poczta i komunikacja firmowa" },
  { slug: "fynrafinance", name: "FynraFinance", letter: "F", symbol: "bars", desc: "Finanse, faktury i rozliczenia" },
  { slug: "hirahr", name: "HiraHR", letter: "H", symbol: "people", desc: "Kadry, urlopy i dokumenty HR" },
  { slug: "kivotasks", name: "KivoTasks", letter: "K", symbol: "tasks", desc: "Zadania, sprinty i projekty" },
  { slug: "timotime", name: "TimoTime", letter: "T", symbol: "clock", desc: "Rejestracja czasu pracy i grafiki" },
];

export const variants = ["brand", "mono", "moonlight", "amethyst", "emerald", "ruby", "gold"];

const letters = {
  A: "M27.5 77 38 51l10.5 26M31.6 68h12.8",
  T: "M27 52.5h22M38 52.5V77",
  K: "M29.5 51v26M47.5 51 30 66.5M35.6 61.6 48 77",
  H: "M28.5 51v26M47.5 51v26M28.5 64h19",
  F: "M31 77V51.5h16.5M31 63.5h13.5",
};

const symbols = {
  mail: (id, c) => `
  <rect x="52" y="14" width="58" height="50" rx="7" fill="${c.l1}"/>
  <path d="M62 27h38M62 37h26" stroke="${c.l2}" stroke-width="5" stroke-linecap="round"/>
  <rect x="38" y="36" width="84" height="66" rx="14" fill="url(#${id}-back)"/>
  <path d="M38 50 80 76l42-26" stroke="${c.l1}" stroke-opacity=".85" stroke-width="6" stroke-linejoin="round" fill="none"/>`,

  clock: (id, c) => `
  <circle cx="82" cy="64" r="44" fill="url(#${id}-back)"/>
  <circle cx="82" cy="64" r="33" fill="${c.l1}"/>
  <path d="M82 36v6M110 64h-6M82 92v-6" stroke="${c.l2}" stroke-width="4" stroke-linecap="round"/>
  <path d="M86 42v22l14 9" stroke="${c.dd}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <circle cx="86" cy="64" r="4.5" fill="${c.m}"/>`,

  tasks: (id, c) => `
  <rect x="50" y="10" width="64" height="20" rx="8" fill="${c.l2}" opacity=".55"/>
  <rect x="38" y="18" width="84" height="96" rx="14" fill="url(#${id}-back)"/>
  <rect x="74" y="34" width="14" height="14" rx="4" fill="${c.l1}"/>
  <path d="m77.5 41 2.6 2.6 4.6-5" stroke="${c.d}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <path d="M95 41h17" stroke="${c.l1}" stroke-width="5" stroke-linecap="round"/>
  <rect x="74" y="59" width="14" height="14" rx="4" fill="${c.l1}"/>
  <path d="m77.5 66 2.6 2.6 4.6-5" stroke="${c.d}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <path d="M95 66h12" stroke="${c.l1}" stroke-width="5" stroke-linecap="round"/>
  <rect x="75.5" y="85.5" width="11" height="11" rx="3" stroke="${c.l1}" stroke-width="3" fill="none"/>
  <path d="M95 91h15" stroke="${c.l1}" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/>`,

  people: (id, c) => `
  <circle cx="100" cy="36" r="15" fill="url(#${id}-sub)"/>
  <path d="M74 98a26 26 0 0 1 52 0v6a8 8 0 0 1-8 8H82a8 8 0 0 1-8-8z" fill="url(#${id}-sub)"/>
  <circle cx="74" cy="46" r="18" fill="url(#${id}-back)"/>
  <path d="M42 106a32 32 0 0 1 64 0v2a8 8 0 0 1-8 8H50a8 8 0 0 1-8-8z" fill="url(#${id}-back)"/>
  <circle cx="74" cy="46" r="18" fill="none" stroke="${c.l1}" stroke-opacity=".5" stroke-width="2"/>`,

  bars: (id, c) => `
  <rect x="58" y="66" width="18" height="48" rx="6" fill="url(#${id}-hi)"/>
  <rect x="81" y="42" width="18" height="72" rx="6" fill="url(#${id}-back)"/>
  <rect x="104" y="16" width="18" height="98" rx="6" fill="url(#${id}-sub)"/>
  <rect x="104" y="16" width="18" height="98" rx="6" fill="url(#${id}-shine)"/>`,
};

function productIcon({ id, letter, symbol, c }) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" role="img" aria-label="${id}">
${productIconBody({ id, letter, symbol, c })}
</svg>`;
}

function productIconBody({ id, letter, symbol, c }) {
  return `  <defs>
    <linearGradient id="${id}-back" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c.l2}"/><stop offset="1" stop-color="${c.m}"/>
    </linearGradient>
    <linearGradient id="${id}-hi" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c.l1}"/><stop offset="1" stop-color="${c.l2}"/>
    </linearGradient>
    <linearGradient id="${id}-sub" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c.m}"/><stop offset="1" stop-color="${c.dd}"/>
    </linearGradient>
    <linearGradient id="${id}-plate" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c.d}"/><stop offset="1" stop-color="${c.dd}"/>
    </linearGradient>
    <linearGradient id="${id}-shine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <filter id="${id}-shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="2" dy="3" stdDeviation="3" flood-color="${c.dd}" flood-opacity=".35"/>
    </filter>
  </defs>
  ${symbols[symbol](id, c)}
  <g filter="url(#${id}-shadow)">
    <rect x="8" y="34" width="60" height="60" rx="14" fill="url(#${id}-plate)"/>
  </g>
  <rect x="8.8" y="34.8" width="58.4" height="58.4" rx="13.2" fill="url(#${id}-shine)"/>
  <path d="${letters[letter]}" stroke="#ffffff" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>`;
}

// Ikona aplikacji na telefon. App Store nie przyjmuje przezroczystości, a Android składa ikonę z tła i pierwszego
// planu przyciętego maską, więc są dwa pliki: `app` (pełny kwadrat w kolorze `dd` motywu, ikona na 80% szerokości)
// i `app-foreground` (przezroczysty, ikona na 52% w bezpiecznej strefie maski Androida).
export const appIcon = { scale: 0.8, foregroundScale: 0.52 };

function scaled(body, scale) {
  const offset = Number(((128 * (1 - scale)) / 2).toFixed(2));
  return `  <g transform="translate(${offset} ${offset}) scale(${scale})">\n${body}\n  </g>`;
}

function productAppIcon({ id, letter, symbol, c, foreground }) {
  const body = productIconBody({ id, letter, symbol, c });
  const background = foreground ? "" : `  <rect width="128" height="128" fill="${c.dd}"/>\n`;
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none" role="img" aria-label="${id}">
${background}${scaled(body, foreground ? appIcon.foregroundScale : appIcon.scale)}
</svg>`;
}

// Ikona powiadomień Androida: system bierze z niej tylko przezroczystość, więc to biały kafel z wyciętą literą.
function productNotificationIcon({ id, letter }) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 30 68 68" fill="none" role="img" aria-label="${id}">
  <mask id="${id}-letter" maskUnits="userSpaceOnUse" x="4" y="30" width="68" height="68">
    <rect x="4" y="30" width="68" height="68" fill="#ffffff"/>
    <path d="${letters[letter]}" stroke="#000000" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  </mask>
  <rect x="8" y="34" width="60" height="60" rx="14" fill="#ffffff" mask="url(#${id}-letter)"/>
</svg>`;
}

export function generateProducts(assetsRoot) {
  const dir = join(assetsRoot, "icons/products");
  rmSync(dir, { recursive: true, force: true });
  let count = 0;
  for (const pr of products) {
    for (const v of variants) {
      const c = v === "brand" ? brand[pr.slug] : themes[v];
      const p = join(dir, pr.slug, `${pr.slug}-${v}.svg`);
      mkdirSync(dirname(p), { recursive: true });
      writeFileSync(p, productIcon({ id: `${pr.slug}-${v}`, letter: pr.letter, symbol: pr.symbol, c }).trim() + "\n");
      count++;
    }
    for (const foreground of [false, true]) {
      const name = foreground ? `${pr.slug}-app-foreground` : `${pr.slug}-app`;
      const icon = productAppIcon({ id: name, letter: pr.letter, symbol: pr.symbol, c: brand[pr.slug], foreground });
      writeFileSync(join(dir, pr.slug, `${name}.svg`), icon.trim() + "\n");
      count++;
    }
    const notification = `${pr.slug}-app-notification`;
    const icon = productNotificationIcon({ id: notification, letter: pr.letter });
    writeFileSync(join(dir, pr.slug, `${notification}.svg`), icon.trim() + "\n");
    count++;
  }
  return count;
}
