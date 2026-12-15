// Generator znaków Monorise (M — wersja A), MonorisePortal (P), MonoriseToolbox (T) i banerów.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const C = {
  ink: "#07080f",
  raised: "#0c0e1d",
  line: "#1f2340",
  fg: "#f1f5f9",
  muted: "#8b93b5",
  accent: "#c4b5fd",
  indigoNight: "#1e1b4b",
  indigoDeep: "#312e81",
  indigoDark: "#4338ca",
  indigo: "#6366f1",
  violet: "#8b5cf6",
  purple: "#c084fc",
  pink: "#f472b6",
  amber: "#fbbf24",
  gold: "#fde68a",
};

export const svg = (label, body, vb = "0 0 128 128") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none" role="img" aria-label="${label.replace(/&/g, "&amp;")}">${body}</svg>`;

function roundPoly(pts) {
  const n = pts.length;
  const f = (v) => +v.toFixed(2);
  const seg = pts.map(([x, y, r = 0], i) => {
    const [px, py] = pts[(i - 1 + n) % n];
    const [nx, ny] = pts[(i + 1) % n];
    const d1 = Math.hypot(px - x, py - y);
    const d2 = Math.hypot(nx - x, ny - y);
    const k1 = Math.min(r, d1 * 0.45) / d1;
    const k2 = Math.min(r, d2 * 0.45) / d2;
    return {
      a: [f(x + (px - x) * k1), f(y + (py - y) * k1)],
      v: [f(x), f(y)],
      b: [f(x + (nx - x) * k2), f(y + (ny - y) * k2)],
      r,
    };
  });
  let d = `M${seg[0].a[0]} ${seg[0].a[1]}`;
  for (const s of seg) {
    d += `L${s.a[0]} ${s.a[1]}`;
    if (s.r > 0) d += `Q${s.v[0]} ${s.v[1]} ${s.b[0]} ${s.b[1]}`;
  }
  return d + "Z";
}

function intersect([x1, y1], [x2, y2], [x3, y3], [x4, y4]) {
  const denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
  return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
}

// ── Oficjalne M Monorise (wersja A: inset 4, szerokość 82 px, wyższe przecięcie V) ──
function buildM() {
  const inset = 4;
  const xL = 19 + inset;
  const xR = 109 - inset;
  const yT = 30;
  const yB = 98;
  const w = 16.5;
  const gap = 5.2;
  const wd = w * 0.92;
  const rOut = 3.2, rIn = 1.3, rPeak = 2;
  const cx = 64;

  const slopeDx = -32.7;
  const slopeDy = 68;
  const lenR = Math.hypot(slopeDx, slopeDy);
  const uxR = slopeDx / lenR;
  const uyR = slopeDy / lenR;
  const nxR = uyR;
  const nyR = -uxR;

  const rTopA = [xR - w, yT];
  const tCenter = (cx - 4.0 - rTopA[0]) / uxR;
  const yMid = rTopA[1] + tCenter * uyR;
  const rTopB = [cx - 4.0, yMid];

  const rBotA = [rTopA[0] + nxR * wd, rTopA[1] + nyR * wd];
  const rBotB = [rTopB[0] + nxR * wd, rTopB[1] + nyR * wd];
  const rInnerMeet = intersect(rBotA, rBotB, [xR - w, yT], [xR - w, yB]);
  const rBotEnd = intersect(rBotA, rBotB, [0, yMid], [128, yMid]);

  const seamA = [rTopA[0] - nxR * gap, rTopA[1] - nyR * gap];
  const seamB = [rTopB[0] - nxR * gap, rTopB[1] - nyR * gap];

  const lTopA = [xL + w, yT];
  const lTopB = [xL + w - uxR * 100, yT + uyR * 100];
  const nxL = -nxR;
  const nyL = nyR;
  const lBotA = [lTopA[0] + nxL * wd, lTopA[1] + nyL * wd];
  const lBotB = [lTopB[0] + nxL * wd, lTopB[1] + nyL * wd];

  const lSeamTop = intersect(lTopA, lTopB, seamA, seamB);
  const lSeamBot = intersect(lBotA, lBotB, seamA, seamB);
  const lInnerMeet = intersect(lBotA, lBotB, [xL + w, yT], [xL + w, yB]);

  return {
    left: roundPoly([
      [xL, yB, rOut], [xL, yT, rOut], [xL + w, yT, rPeak],
      [lSeamTop[0], lSeamTop[1], rIn], [lSeamBot[0], lSeamBot[1], rIn],
      [lInnerMeet[0], lInnerMeet[1], rIn], [xL + w, yB, rIn],
    ]),
    right: roundPoly([
      [rTopB[0], yMid, rPeak], [rTopA[0], yT, rPeak], [xR, yT, rOut], [xR, yB, rOut],
      [xR - w, yB, rIn], [rInnerMeet[0], rInnerMeet[1], rIn], [rBotEnd[0], yMid, rPeak],
    ]),
    leftDiag: roundPoly([
      [xL + w, yT, 0], [lSeamTop[0], lSeamTop[1], 0],
      [lSeamBot[0], lSeamBot[1], 0], [lInnerMeet[0], lInnerMeet[1], 0],
    ]),
    rightStem: roundPoly([
      [xR - w, yT, 0], [xR, yT, 0], [xR, yB, 0], [xR - w, yB, 0],
    ]),
  };
}
const M_GEO = buildM();

export function markM(id, { mono = false } = {}) {
  return `
  <defs>
    <linearGradient id="${id}-l" x1="20" y1="98" x2="48" y2="30" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${C.indigoDark}"/><stop offset="1" stop-color="${C.indigo}"/>
    </linearGradient>
    <linearGradient id="${id}-ld" x1="36" y1="30" x2="66" y2="84" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${C.indigoDeep}" stop-opacity=".55"/><stop offset="1" stop-color="${C.indigoNight}" stop-opacity=".18"/>
    </linearGradient>
    <linearGradient id="${id}-r" x1="54" y1="98" x2="108" y2="28" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${C.violet}"/><stop offset=".52" stop-color="${C.purple}"/><stop offset="1" stop-color="${C.amber}"/>
    </linearGradient>
    <linearGradient id="${id}-rs" x1="88" y1="30" x2="108" y2="98" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${C.amber}" stop-opacity=".14"/><stop offset=".58" stop-color="${C.indigoDeep}" stop-opacity=".35"/><stop offset="1" stop-color="${C.indigoNight}" stop-opacity=".56"/>
    </linearGradient>
    <clipPath id="${id}-cl"><path d="${M_GEO.left}"/></clipPath>
    <mask id="${id}-mr">
      <path d="${M_GEO.right}" fill="#fff"/>
      <rect x="60" y="41.5" width="54" height="2.2" fill="#000"/>
      <rect x="60" y="48.5" width="54" height="3.1" fill="#000"/>
      <rect x="60" y="56.7" width="54" height="4.0" fill="#000"/>
    </mask>
  </defs>
  <path d="${M_GEO.left}" fill="${mono ? "#f1f5f9" : `url(#${id}-l)`}"/>
  ${mono ? "" : `<path d="${M_GEO.leftDiag}" fill="url(#${id}-ld)" clip-path="url(#${id}-cl)"/>`}
  <g mask="url(#${id}-mr)">
    <path d="${M_GEO.right}" fill="${mono ? "#f1f5f9" : `url(#${id}-r)`}"/>
    ${mono ? "" : `<path d="${M_GEO.rightStem}" fill="url(#${id}-rs)"/>`}
  </g>`;
}

// Grubsze, wyraziste litery geometryczne P i T (ExtraBold/Black w plakietce 30×30)
const BADGE_LETTER = {
  P: "M8.8 23.4V6.6h7.7c3.7 0 6.1 2.1 6.1 5.4 0 3.4-2.4 5.5-6.1 5.5h-3v5.9h-4.7Zm4.7-9.6h2.6c1.2 0 2-.7 2-1.8 0-1.1-.8-1.8-2-1.8h-2.6v3.6Z",
  T: "M7.2 10.6V6.6h15.6v4h-5.4v12.8h-4.8V10.6H7.2Z",
};

// Portal i Toolbox: zmniejszone, optycznie wyśrodkowane M + wypełniona plakietka indygo-fiolet (bez gradientowej ramki)
// z przezroczystym wycięciem maską (działa idealnie na ciemnym, jasnym i w wersji bez kafla!).
function markWithBadge(id, letter) {
  return `
  <defs>
    <linearGradient id="${id}-lbg" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="${C.indigoNight}"/><stop offset=".52" stop-color="${C.indigoDark}"/><stop offset="1" stop-color="${C.violet}"/>
    </linearGradient>
    <linearGradient id="${id}-bhi" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".48" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <mask id="${id}-bcut">
      <rect width="128" height="128" fill="#fff"/>
      <rect x="7.2" y="46.2" width="35.6" height="35.6" rx="10.8" fill="#000"/>
    </mask>
  </defs>
  <g mask="url(#${id}-bcut)">
    <g transform="translate(11.5 9) scale(.86)">${markM(`${id}-m`)}</g>
  </g>
  <g transform="translate(10 49)">
    <rect x="0" y="0" width="30" height="30" rx="8.5" fill="url(#${id}-lbg)"/>
    <rect x="0" y="0" width="30" height="30" rx="8.5" fill="url(#${id}-bhi)"/>
    <rect x="0" y="0" width="30" height="30" rx="8.5" stroke="#ffffff" stroke-opacity=".22" stroke-width="1"/>
    <path d="${BADGE_LETTER[letter]}" fill="#ffffff" fill-rule="evenodd"/>
  </g>`;
}

export const markP = (id) => markWithBadge(id, "P");
export const markT = (id) => markWithBadge(id, "T");

export function tile(id, mark, light = false) {
  const bg1 = light ? "#ffffff" : "#111326";
  const bg2 = light ? "#f4f5fb" : "#06070e";
  const br1 = light ? "#4f46e5" : C.indigo;
  const br2 = light ? "#a855f7" : C.purple;
  const br3 = light ? "#f59e0b" : C.amber;
  return `
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/>
    </linearGradient>
    <linearGradient id="${id}-br" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="${br1}" stop-opacity="${light ? ".8" : ".48"}"/>
      <stop offset=".52" stop-color="${br2}" stop-opacity="${light ? ".7" : ".36"}"/>
      <stop offset="1" stop-color="${br3}" stop-opacity="${light ? ".9" : ".62"}"/>
    </linearGradient>
    <linearGradient id="${id}-sheen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="${light ? "0" : ".08"}"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}-tc"><rect x="1" y="1" width="126" height="126" rx="28"/></clipPath>
  </defs>
  <g clip-path="url(#${id}-tc)">
    <rect x="1" y="1" width="126" height="126" rx="28" fill="url(#${id}-bg)"/>
    ${mark(`${id}-in`, { light })}
    <rect x="1" y="1" width="126" height="126" rx="28" fill="url(#${id}-sheen)"/>
  </g>
  <rect x="1" y="1" width="126" height="126" rx="28" stroke="url(#${id}-br)" stroke-width="${light ? "1.8" : "1.3"}"/>`;
}

export function banner(id, light = false) {
  const name = light
    ? [["0", C.indigoNight], [".3", C.indigoDark], [".65", "#a21caf"], ["1", "#d97706"]]
    : [["0", "#ffffff"], [".3", "#c4b5fd"], [".65", "#f0abfc"], ["1", C.amber]];
  const subColor = light ? C.indigoNight : "#ffffff";
  const stops = (a) => a.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("");
  return svg(
    "Monorise Team",
    `
  <defs>
    <linearGradient id="${id}-name" x1="0" y1="0" x2="1" y2="0">${stops(name)}</linearGradient>
  </defs>
  <svg x="0" y="0" width="128" height="128" viewBox="0 0 128 128" fill="none">${tile(`${id}-t`, markM, light)}</svg>
  <text x="150" y="84" fill="url(#${id}-name)" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Helvetica, Arial, sans-serif" font-size="66" font-weight="900" letter-spacing="-2.3">Monorise</text>
  <text x="153" y="112" fill="${subColor}" font-family="ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace" font-size="14" font-weight="700" letter-spacing="3.1">TEAM</text>`,
    "0 0 500 128",
  );
}

export function generateMonorise(assetsRoot) {
  const dir = join(assetsRoot, "logos/monorise");
  rmSync(dir, { recursive: true, force: true });
  const write = (name, content) => {
    const p = join(dir, name);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, content.trim() + "\n");
  };

  const marks = {
    monorise: markM,
    "monorise-portal": markP,
    "monorise-toolbox": markT,
  };
  for (const [name, mark] of Object.entries(marks)) {
    write(`${name}.svg`, svg(name, tile(name, mark, false)));
    write(`${name}-light.svg`, svg(name, tile(`${name}-light`, mark, true)));
    write(`${name}-mark.svg`, svg(name, mark(`${name}-mark`, { light: false })));
  }
  write("monorise-wordmark.svg", banner("wordmark", false));
  write("monorise-wordmark-light.svg", banner("wordmark-light", true));
  return Object.keys(marks).length * 3 + 2;
}
