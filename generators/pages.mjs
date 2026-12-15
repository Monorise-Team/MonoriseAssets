// Generator stron podglądu zasobów (index.html, pages/): bez kart i pudełek, otwarta galeria z płynnymi
// animacjami, przełącznikiem tła całej strony, selektorem rozmiaru z pobieraniem SVG/PNG i stroną tapet.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { C } from "./monorise.mjs";
import { products, themes, variants } from "./products.mjs";
import { wallpapers } from "./wallpapers.mjs";

const CSS = `
@view-transition{navigation:auto}
:root{
  --ink:#06070d;--line:rgba(255,255,255,.075);--line-hi:rgba(255,255,255,.16);
  --fg:#f3f5fa;--muted:#8890b0;--accent:${C.accent};--ease:cubic-bezier(.22,1,.36,1);
}
*{box-sizing:border-box}
html{scroll-behavior:smooth;background:var(--ink)}
body{
  margin:0;min-height:100dvh;color:var(--fg);
  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,system-ui,sans-serif;
  line-height:1.5;-webkit-font-smoothing:antialiased;
  transition:background-color .3s var(--ease),color .3s var(--ease);
  background:
    radial-gradient(900px 420px at 18% -8%,rgba(99,102,241,.16),transparent 62%),
    radial-gradient(760px 380px at 84% -6%,rgba(251,191,36,.09),transparent 60%),
    radial-gradient(700px 420px at 55% 6%,rgba(192,132,252,.08),transparent 65%),
    var(--ink);
}
body[data-surface="light"]{
  --ink:#f8fafc;--line:rgba(15,23,42,.08);--line-hi:rgba(15,23,42,.18);
  --fg:#0f172a;--muted:#64748b;--accent:#4f46e5;
  background:
    radial-gradient(900px 420px at 18% -8%,rgba(99,102,241,.08),transparent 62%),
    radial-gradient(760px 380px at 84% -6%,rgba(251,191,36,.08),transparent 60%),
    #f8fafc;
}
body[data-surface="grid"]{
  background-color:#090b15;
  background-image:
    linear-gradient(45deg,rgba(255,255,255,.035) 25%,transparent 25%),
    linear-gradient(-45deg,rgba(255,255,255,.035) 25%,transparent 25%),
    linear-gradient(45deg,transparent 75%,rgba(255,255,255,.035) 75%),
    linear-gradient(-45deg,transparent 75%,rgba(255,255,255,.035) 75%);
  background-size:24px 24px;background-position:0 0,0 12px,12px -12px,-12px 0;
}
a{color:inherit;text-decoration:none}

/* ── Topbar ── */
.topbar{
  position:sticky;top:0;z-index:30;
  background:rgba(6,7,13,.74);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);
  border-bottom:1px solid var(--line);transition:background .3s var(--ease);
}
body[data-surface="light"] .topbar{background:rgba(248,250,252,.82)}
.topbar-in{max-width:1180px;margin:0 auto;padding:12px 28px;display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:14.5px;letter-spacing:-.02em;margin-right:6px}
.brand img{width:26px;height:26px;transition:transform .35s var(--ease)}
.brand:hover img{transform:scale(1.08) rotate(-3deg)}
.tabs{display:flex;gap:4px;align-items:center}
.tab{
  position:relative;padding:7px 13px;border-radius:999px;font-size:13px;font-weight:500;
  color:var(--muted);transition:color .2s var(--ease),background .2s var(--ease);
}
.tab:hover{color:var(--fg);background:rgba(128,128,160,.1)}
.tab.active{color:var(--fg);background:rgba(128,128,160,.14)}
.tab.active::after{
  content:"";position:absolute;left:16px;right:16px;bottom:-13px;height:2px;border-radius:2px;
  background:linear-gradient(90deg,${C.indigo},${C.purple},${C.amber});
}
.spacer{flex:1}
.btn{
  display:inline-flex;align-items:center;gap:7px;padding:7px 14px;border-radius:999px;
  border:1px solid var(--line-hi);background:rgba(128,128,160,.08);color:var(--fg);
  font:500 12.5px inherit;cursor:pointer;transition:all .22s var(--ease);
}
.btn:hover{border-color:var(--accent);background:rgba(139,92,246,.14);transform:translateY(-1px)}
.btn:active{transform:scale(.97)}
.btn .spin{display:inline-block}
.btn.loading .spin{animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}

/* ── Subtabs (produkty) ── */
.subbar{border-bottom:1px solid var(--line)}
.subtabs{max-width:1180px;margin:0 auto;padding:9px 28px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.subtab{
  padding:5px 12px;border-radius:999px;font-size:12.5px;color:var(--muted);
  transition:all .22s var(--ease);display:inline-flex;align-items:center;gap:7px;
}
.subtab img{width:16px;height:16px;transition:transform .25s var(--ease)}
.subtab:hover{color:var(--fg);background:rgba(128,128,160,.1)}
.subtab:hover img{transform:scale(1.15)}
.subtab.active{color:var(--fg);background:rgba(139,92,246,.18);box-shadow:inset 0 0 0 1px rgba(139,92,246,.35)}

/* ── Main & Hero ── */
main{max-width:1180px;margin:0 auto;padding:42px 28px 96px}
.hero{display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;padding-bottom:24px;border-bottom:1px solid var(--line)}
.eyebrow{
  display:inline-flex;align-items:center;gap:8px;font:600 11px ui-monospace,SFMono-Regular,Menlo,monospace;
  letter-spacing:.16em;text-transform:uppercase;margin-bottom:10px;
  background:linear-gradient(90deg,#818cf8,#c084fc,#fbbf24);-webkit-background-clip:text;color:transparent;
}
h1{margin:0;font-size:clamp(28px,4vw,40px);font-weight:800;letter-spacing:-.035em;line-height:1.1}
.lead{margin:10px 0 0;color:var(--muted);font-size:14.5px;max-width:56ch}
.lead code{font:12.5px ui-monospace,monospace;color:var(--fg);background:rgba(128,128,160,.14);padding:2px 7px;border-radius:6px}

/* ── Przełącznik tła i rozmiaru ── */
.controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.seg{
  display:inline-flex;padding:3px;border-radius:999px;background:rgba(128,128,160,.08);
  border:1px solid var(--line);gap:2px;
}
.seg button{
  border:0;background:transparent;color:var(--muted);font:500 12px inherit;
  padding:6px 12px;border-radius:999px;cursor:pointer;transition:all .2s var(--ease);
}
.seg button:hover{color:var(--fg)}
.seg button.active{background:rgba(139,92,246,.22);color:var(--fg)}

/* ── Sekcje (zero kart, tylko delikatna linia rozdzielająca) ── */
.section{padding:30px 0;border-bottom:1px solid var(--line)}
.section:last-child{border-bottom:0}
.sec-head{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin-bottom:22px;flex-wrap:wrap}
.sec-head h2{margin:0;font-size:17px;font-weight:650;letter-spacing:-.015em}
.sec-head p{margin:0;font-size:13px;color:var(--muted)}

/* ── Lista nawigacyjna (Start) ── */
.nav-list{display:flex;flex-direction:column}
.nav-row{
  display:grid;grid-template-columns:236px 1fr auto;align-items:center;gap:24px;
  padding:20px 16px;margin:0 -16px;border-radius:16px;border-bottom:1px solid var(--line);
  transition:background .25s var(--ease),transform .25s var(--ease);
}
.nav-row:last-child{border-bottom:0}
.nav-row:hover{background:rgba(128,128,160,.07)}
.nav-row .thumbs{display:flex;align-items:center;gap:10px}
.nav-row .thumbs img{transition:transform .35s var(--ease),filter .35s var(--ease)}
.nav-row:hover .thumbs img:first-child{transform:translateY(-4px) scale(1.07);filter:drop-shadow(0 12px 22px rgba(139,92,246,.3))}
.nav-row:hover .thumbs img:not(:first-child){transform:translateY(-2px)}
.nav-row .meta strong{display:block;font-size:16px;font-weight:650;letter-spacing:-.015em}
.nav-row .meta span{font-size:13.5px;color:var(--muted)}
.nav-row .arrow{font-size:18px;color:var(--muted);transition:transform .25s var(--ease),color .25s var(--ease);padding-right:6px}
.nav-row:hover .arrow{transform:translateX(6px);color:var(--fg)}

/* ── Galeria ikon (ZERO kart, same czyste elementy na otwartym tle) ── */
.gallery{display:flex;gap:34px;flex-wrap:wrap;align-items:flex-end}
.item{
  position:relative;display:flex;flex-direction:column;align-items:center;gap:14px;
  cursor:pointer;padding:6px 4px;transition:transform .35s var(--ease);
}
.item img{
  display:block;transition:transform .38s var(--ease),filter .38s var(--ease);
  will-change:transform;
}
.item:hover{transform:translateY(-6px)}
.item:hover img{transform:scale(1.06);filter:drop-shadow(0 18px 30px rgba(99,102,241,.28))}
.item .cap{
  font:12px ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--muted);
  display:flex;align-items:center;gap:8px;transition:color .25s var(--ease);
}
.item:hover .cap{color:var(--fg)}
.item .dl{
  font:600 10.5px ui-monospace,monospace;padding:3px 9px;border-radius:999px;
  background:rgba(139,92,246,.16);color:var(--accent);
  opacity:.55;transform:translateY(2px);transition:all .25s var(--ease);
}
.item:hover .dl{opacity:1;transform:none;background:rgba(139,92,246,.28)}

/* ── Banery (bez kart) ── */
.banners{display:flex;flex-direction:column;gap:28px}
.banner-row{
  display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;
  padding:20px 0;transition:transform .3s var(--ease);
}
.banner-row img{height:80px;width:auto;max-width:100%;transition:transform .35s var(--ease)}
.banner-row:hover img{transform:translateX(4px)}

/* ── Pasek eksportu rozmiaru (zamiast ściany małych ikon) ── */
.export-bar{
  display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;
  padding:16px 0;
}
.export-bar .left{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.export-bar label{font-size:13px;color:var(--muted)}
.export-select{
  appearance:none;background:rgba(128,128,160,.1);border:1px solid var(--line-hi);
  color:var(--fg);font:500 13px ui-monospace,monospace;padding:7px 14px;border-radius:999px;cursor:pointer;
}
.export-select option{background:#0d1020;color:#fff}

/* ── Tapety: siatka podglądów 16:9 z pobieraniem pełnego JPG ── */
.walls{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:22px}
.wall{display:flex;flex-direction:column;gap:10px}
.wall a.shot{display:block;border-radius:14px;overflow:hidden;border:1px solid var(--line-hi);aspect-ratio:16/9;background:rgba(128,128,160,.08)}
.wall img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .4s var(--ease)}
.wall a.shot:hover img{transform:scale(1.03)}
.wall .cap{display:flex;align-items:baseline;justify-content:space-between;gap:12px;font-size:13px}
.wall .cap span{color:var(--muted)}
.wall .cap a{color:var(--fg);text-decoration:none;font-weight:600}
.wall .cap a:hover{text-decoration:underline}
.thumbs img.wthumb{width:64px;height:36px;object-fit:cover;border-radius:6px;border:1px solid var(--line-hi)}

/* ── Animacje wejścia ── */
@keyframes riseIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.anim{opacity:0;animation:riseIn .5s var(--ease) forwards;animation-delay:calc(var(--i,0) * 45ms)}
.pulse img{animation:pulseGlow .45s var(--ease)}
@keyframes pulseGlow{0%{transform:scale(.95);opacity:.55}100%{transform:none;opacity:1}}
@media(prefers-reduced-motion:reduce){.anim,.item,.nav-row,.btn,.brand img,.banner-row img{animation:none!important;opacity:1!important;transition:none!important}}

/* ── Modal podglądu i eksportu (klik na dowolne logo) ── */
.modal{
  position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:24px;
  background:rgba(4,5,10,.78);backdrop-filter:blur(16px);opacity:0;pointer-events:none;transition:opacity .25s var(--ease);
}
.modal.open{opacity:1;pointer-events:auto}
.modal-box{
  width:min(540px,100%);border-radius:24px;padding:28px;background:#0d1020;border:1px solid var(--line-hi);color:#f3f5fa;
  transform:scale(.94) translateY(10px);transition:transform .32s var(--ease);
}
.modal.open .modal-box{transform:none}
.modal-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}
.modal-head strong{font:600 14px ui-monospace,monospace}
.modal-close{border:0;background:rgba(255,255,255,.08);color:#fff;width:32px;height:32px;border-radius:999px;cursor:pointer;font-size:16px}
.modal-close:hover{background:rgba(255,255,255,.16)}
.modal-preview{
  display:flex;align-items:center;justify-content:center;height:260px;border-radius:16px;
  background:#06070d;margin-bottom:20px;transition:background .25s var(--ease);
}
.modal-preview.light{background:#f8fafc}
.modal-preview img{transition:width .25s var(--ease),height .25s var(--ease)}
.modal-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}

/* ── Toast ── */
.toast{
  position:fixed;right:22px;bottom:22px;padding:10px 16px;border-radius:999px;
  background:#151936;border:1px solid rgba(196,181,253,.35);color:#fff;font-size:13px;
  opacity:0;transform:translateY(10px);transition:all .25s var(--ease);pointer-events:none;z-index:70;
}
.toast.show{opacity:1;transform:none}

@media(max-width:720px){
  .nav-row{grid-template-columns:1fr;gap:12px}
  .nav-row .arrow{display:none}
  .topbar-in,.subtabs,main{padding-left:18px;padding-right:18px}
}
`;

const JS = `
const toastEl=document.getElementById('toast');
function notify(msg){
  toastEl.textContent=msg;toastEl.classList.add('show');
  clearTimeout(window.__tt);window.__tt=setTimeout(()=>toastEl.classList.remove('show'),3000);
}

// Przełącznik tła wspólny dla wszystkich zakładek (zapisywany w localStorage + przekazywany w ?bg= dla file://)
function getInitialSurface(){
  const p=new URLSearchParams(location.search).get('bg');
  if(p==='dark'||p==='light'||p==='grid') return p;
  try{return localStorage.getItem('mr-surface')||'dark'}catch{return 'dark'}
}
function syncLinks(mode){
  document.querySelectorAll('a[href$=".html"],a[href*=".html?"]').forEach(a=>{
    const base=a.getAttribute('href').split('?')[0];
    a.setAttribute('href',mode==='dark'?base:base+'?bg='+mode);
  });
}
function setSurface(mode){
  document.body.dataset.surface=mode;
  try{localStorage.setItem('mr-surface',mode)}catch{}
  document.querySelectorAll('.topbar .seg button').forEach(b=>b.classList.toggle('active',b.dataset.surface===mode));
  syncLinks(mode);
}
setSurface(getInitialSurface());

// Pobieranie SVG albo PNG w wybranym rozmiarze (renderowane na <canvas>)
async function downloadAsset(src, sizeStr, baseName){
  const cleanSrc=src.split('?')[0];
  const fileBase=(baseName||cleanSrc.split('/').pop().replace(/\\.svg$/i,''));
  if(sizeStr==='svg'){
    const a=document.createElement('a');a.href=cleanSrc;a.download=fileBase+'.svg';a.click();
    notify('Pobrano '+fileBase+'.svg');return;
  }
  const px=Number(sizeStr)||256;
  const img=new Image();
  img.crossOrigin='anonymous';
  img.onload=()=>{
    const c=document.createElement('canvas');
    const ratio=(img.naturalWidth&&img.naturalHeight)?img.naturalWidth/img.naturalHeight:1;
    c.width=Math.round(px*ratio);c.height=px;
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    const a=document.createElement('a');
    a.href=c.toDataURL('image/png');
    a.download=fileBase+'-'+px+'px.png';
    a.click();
    notify('Pobrano '+fileBase+'-'+px+'px.png');
  };
  img.onerror=()=>notify('Uruchom node server.mjs, aby eksportować PNG');
  img.src=cleanSrc+'?t='+Date.now();
}

// Przeładuj / wygeneruj zasoby jednym przyciskiem
const IS_LOCAL=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
async function regenerateAssets(btn){
  if(!IS_LOCAL) return;
  btn.disabled=true;btn.classList.add('loading');
  try{
    if(location.protocol==='http:'||location.protocol==='https:'){
      const res=await fetch('/api/regenerate',{method:'POST'});
      if(!res.ok) throw new Error('HTTP '+res.status);
      const data=await res.json();
      const ts=Date.now();
      document.querySelectorAll('img').forEach(img=>{
        const u=img.getAttribute('src').split('?')[0];
        img.setAttribute('src',u+'?t='+ts);
      });
      document.body.classList.add('pulse');
      setTimeout(()=>document.body.classList.remove('pulse'),500);
      notify('Przeładowano '+data.files+' plików ('+data.ms+' ms)');
    }else{
      const ts=Date.now();
      document.querySelectorAll('img').forEach(img=>{
        const u=img.getAttribute('src').split('?')[0];
        img.setAttribute('src',u+'?t='+ts);
      });
      notify('Odświeżono obrazy (uruchom: node server.mjs, aby generować z przycisku)');
    }
  }catch(err){
    notify('Błąd: '+err.message);
  }finally{
    btn.disabled=false;btn.classList.remove('loading');
  }
}

// Modal podglądu i pobrania w wybranym rozmiarze
const modal=document.getElementById('modal');
const mPrev=document.getElementById('m-prev');
const mTitle=document.getElementById('m-title');
const mSize=document.getElementById('m-size');
let mSrc='',mLabel='';
function openZoom(src,label){
  mSrc=src;mLabel=label;mTitle.textContent=label;
  mSize.value='svg';
  renderModalPreview();
  modal.classList.add('open');
}
function renderModalPreview(){
  const v=mSize.value;
  const displayPx=v==='svg'?192:Math.min(200,Math.max(24,Number(v)));
  mPrev.innerHTML='<img src="'+mSrc+'" width="'+displayPx+'" height="'+displayPx+'" alt="'+mLabel+'">';
}
function closeZoom(){modal.classList.remove('open')}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') closeZoom();
  if((e.key==='r'||e.key==='R')&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
    const b=document.getElementById('regen-btn');if(b) regenerateAssets(b);
  }
});
`;

function layout({ title, active, depth, subtabs = "", body }) {
  const root = depth === 0 ? "./" : depth === 1 ? "../" : "../../";
  const nav = [
    ["home", "Start", `${root}index.html`],
    ["monorise", "Monorise", `${root}pages/monorise.html`],
    ["suite", "Portal & Toolbox", `${root}pages/suite.html`],
    ["products", "Produkty", `${root}pages/products.html`],
    ["wallpapers", "Tapety", `${root}pages/wallpapers.html`],
  ]
    .map(([id, label, href]) => `<a class="tab${active === id ? " active" : ""}" href="${href}">${label}</a>`)
    .join("");

  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title} | Monorise Assets</title>
  <link rel="icon" type="image/svg+xml" href="${root}icons/monorise/monorise.svg">
  <style>${CSS}</style>
</head>
<body data-surface="dark">
  <script>(function(){var p=new URLSearchParams(location.search).get('bg');var m=(p==='dark'||p==='light'||p==='grid')?p:(function(){try{return localStorage.getItem('mr-surface')}catch{return null}})()||'dark';document.body.dataset.surface=m;})();</script>
  <header class="topbar">
    <div class="topbar-in">
      <a class="brand" href="${root}index.html">
        <img src="${root}icons/monorise/monorise.svg" alt="Monorise">
        <span>Monorise Assets</span>
      </a>
      <nav class="tabs">${nav}</nav>
      <div class="spacer"></div>
      <div class="seg" aria-label="Tło strony">
        <button type="button" data-surface="dark" class="active" onclick="setSurface('dark')">Ciemne</button>
        <button type="button" data-surface="light" onclick="setSurface('light')">Jasne</button>
        <button type="button" data-surface="grid" onclick="setSurface('grid')">Siatka</button>
      </div>
      <button id="regen-btn" class="btn" type="button" onclick="regenerateAssets(this)" title="Skrót: R">
        <span class="spin">↻</span><span>Przeładuj zasoby</span>
      </button>
      <script>if(!['localhost','127.0.0.1','[::1]'].includes(location.hostname))document.getElementById('regen-btn').style.display='none';</script>
    </div>
  </header>
  ${subtabs ? `<div class="subbar"><div class="subtabs">${subtabs}</div></div>` : ""}
  <main>${body}</main>

  <div class="modal" id="modal" onclick="if(event.target===this)closeZoom()">
    <div class="modal-box">
      <div class="modal-head">
        <strong id="m-title"></strong>
        <button class="modal-close" type="button" onclick="closeZoom()" aria-label="Zamknij">×</button>
      </div>
      <div class="modal-preview" id="m-prev"></div>
      <div class="modal-foot">
        <div class="seg">
          <button type="button" class="active" onclick="mPrev.classList.remove('light');this.classList.add('active');this.nextElementSibling.classList.remove('active')">Ciemne</button>
          <button type="button" onclick="mPrev.classList.add('light');this.classList.add('active');this.previousElementSibling.classList.remove('active')">Jasne</button>
        </div>
        <div class="controls">
          <select id="m-size" class="export-select" onchange="renderModalPreview()">
            <option value="svg">SVG (wektor)</option>
            <option value="1024">PNG · 1024 px</option>
            <option value="512">PNG · 512 px</option>
            <option value="256">PNG · 256 px</option>
            <option value="128">PNG · 128 px</option>
            <option value="64">PNG · 64 px</option>
            <option value="32">PNG · 32 px</option>
            <option value="16">PNG · 16 px</option>
          </select>
          <button class="btn" type="button" onclick="downloadAsset(mSrc,mSize.value)">↓ Pobierz</button>
        </div>
      </div>
    </div>
  </div>

  <div class="toast" id="toast"></div>
  <script>${JS}</script>
</body>
</html>`;
}

const surfaceSwitch = "";

const specimen = (src, label, { size = 148, i = 0 } = {}) => `
<div class="item anim" style="--i:${i}" onclick="openZoom('${src}','${label}')">
  <img src="${src}" width="${size}" height="${size}" alt="${label}">
  <div class="cap">
    <span>${label}</span>
    <span class="dl">Pobierz</span>
  </div>
</div>`;

// Kompaktowy pasek szybkiego pobierania rozmiaru (bez ściany małych ikon)
const exportBar = (id, files) => `
<div class="export-bar anim" style="--i:4">
  <div class="left">
    <label for="${id}-file">Szybki eksport:</label>
    <select id="${id}-file" class="export-select">
      ${files.map(([src, label]) => `<option value="${src}">${label}</option>`).join("")}
    </select>
    <select id="${id}-size" class="export-select">
      <option value="svg">SVG (wektor)</option>
      <option value="1024">PNG · 1024 px</option>
      <option value="512">PNG · 512 px</option>
      <option value="256">PNG · 256 px</option>
      <option value="128">PNG · 128 px</option>
      <option value="64">PNG · 64 px</option>
      <option value="32">PNG · 32 px</option>
      <option value="16">PNG · 16 px</option>
    </select>
  </div>
  <button class="btn" type="button" onclick="downloadAsset(document.getElementById('${id}-file').value,document.getElementById('${id}-size').value)">↓ Pobierz wybrany rozmiar</button>
</div>`;

const productSubtabs = (depth, current) => {
  const root = depth === 1 ? "../" : "../../";
  const all = `<a class="subtab${current === "all" ? " active" : ""}" href="${root}pages/products.html">Wszystkie</a>`;
  const each = products
    .map(
      (pr) =>
        `<a class="subtab${current === pr.slug ? " active" : ""}" href="${root}pages/products/${pr.slug}.html"><img src="${root}icons/products/${pr.slug}/${pr.slug}-brand.svg" alt="">${pr.name}</a>`,
    )
    .join("");
  return all + each;
};

export function generatePages(assetsRoot) {
  const write = (rel, html) => {
    const p = join(assetsRoot, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, html.trim() + "\n");
  };

  rmSync(join(assetsRoot, "pages"), { recursive: true, force: true });

  // 1. Strona główna (zostawiona dokładnie w czystym stylu listy)
  const productRows = products
    .map(
      (pr, idx) => `
    <a class="nav-row anim" style="--i:${idx + 4}" href="./pages/products/${pr.slug}.html">
      <div class="thumbs">
        <img src="./icons/products/${pr.slug}/${pr.slug}-brand.svg" width="48" height="48" alt="${pr.name}">
        <img src="./icons/products/${pr.slug}/${pr.slug}-moonlight.svg" width="28" height="28" alt="">
        <img src="./icons/products/${pr.slug}/${pr.slug}-amethyst.svg" width="28" height="28" alt="">
        <img src="./icons/products/${pr.slug}/${pr.slug}-emerald.svg" width="28" height="28" alt="">
        <img src="./icons/products/${pr.slug}/${pr.slug}-ruby.svg" width="26" height="26" alt="">
        <img src="./icons/products/${pr.slug}/${pr.slug}-gold.svg" width="26" height="26" alt="">
      </div>
      <div class="meta">
        <strong>${pr.name}</strong>
        <span>${pr.desc} · ${variants.length} wariantów kolorystycznych</span>
      </div>
      <span class="arrow">→</span>
    </a>`,
    )
    .join("");

  write(
    "index.html",
    layout({
      title: "Start",
      active: "home",
      depth: 0,
      body: `
        <div class="hero anim" style="--i:0">
          <div>
            <div class="eyebrow">Monorise Brand System</div>
            <h1>Centrum zasobów Monorise</h1>
            <p class="lead">Uruchom <code>node server.mjs</code> i naciskaj <code>R</code>, aby przeładowywać na żywo.</p>
          </div>
        </div>

        <section class="section">
          <div class="sec-head anim" style="--i:1"><h2>Marka i narzędzia</h2></div>
          <div class="nav-list">
            <a class="nav-row anim" style="--i:1" href="./pages/monorise.html">
              <div class="thumbs">
                <img src="./icons/monorise/monorise.svg" width="52" height="52" alt="Monorise">
                <img src="./icons/monorise/monorise-light.svg" width="38" height="38" alt="">
              </div>
              <div class="meta"><strong>Monorise</strong><span>Oficjalne M (wersja A, Sunrise Slits), wariant jasny, sam znak i banery TEAM.</span></div>
              <span class="arrow">→</span>
            </a>
            <a class="nav-row anim" style="--i:2" href="./pages/suite.html">
              <div class="thumbs">
                <img src="./icons/monorise/monorise-portal.svg" width="52" height="52" alt="Portal">
                <img src="./icons/monorise/monorise-toolbox.svg" width="52" height="52" alt="Toolbox">
              </div>
              <div class="meta"><strong>Portal &amp; Toolbox</strong><span>MonorisePortal (P) i MonoriseToolbox (T): ciemne, jasne, mark i eksport.</span></div>
              <span class="arrow">→</span>
            </a>
            <a class="nav-row anim" style="--i:3" href="./pages/products.html">
              <div class="thumbs">
                ${products.map((pr) => `<img src="./icons/products/${pr.slug}/${pr.slug}-brand.svg" width="28" height="28" alt="${pr.name}">`).join("")}
              </div>
              <div class="meta"><strong>Wszystkie produkty (zestawienie)</strong><span>Porównanie całego pakietu w motywach Brand, Mono, Moonlight, Amethyst, Emerald, Ruby i Gold.</span></div>
              <span class="arrow">→</span>
            </a>
            <a class="nav-row anim" style="--i:4" href="./pages/wallpapers.html">
              <div class="thumbs">
                ${Object.keys(wallpapers)
                  .slice(0, 3)
                  .map((t) => `<img class="wthumb" src="./wallpapers/previews/${t}.jpg" alt="">`)
                  .join("")}
              </div>
              <div class="meta"><strong>Tapety</strong><span>Dolina z księżycem w każdym motywie: ${Object.keys(wallpapers).length} tapet 2560×1435 do tła aplikacji.</span></div>
              <span class="arrow">→</span>
            </a>
          </div>
        </section>

        <section class="section">
          <div class="sec-head anim" style="--i:4"><h2>Pojedyncze produkty</h2></div>
          <div class="nav-list">${productRows}</div>
        </section>
      `,
    }),
  );

  // 2. Podstrona: Monorise (zero kart!)
  write(
    "pages/monorise.html",
    layout({
      title: "Monorise",
      active: "monorise",
      depth: 1,
      body: `
        <div class="hero anim" style="--i:0">
          <div>
            <div class="eyebrow">Główna marka</div>
            <h1>Monorise</h1>
          </div>
          ${surfaceSwitch}
        </div>

        <section class="section">
          <div class="sec-head"><h2>Warianty znaku</h2></div>
          <div class="gallery">
            ${specimen("../icons/monorise/monorise.svg", "monorise.svg", { size: 164, i: 1 })}
            ${specimen("../icons/monorise/monorise-light.svg", "monorise-light.svg", { size: 164, i: 2 })}
            ${specimen("../icons/monorise/monorise-mark.svg", "monorise-mark.svg", { size: 164, i: 3 })}
          </div>
        </section>

        <section class="section">
          <div class="sec-head"><h2>Eksport</h2></div>
          ${exportBar("mr", [
            ["../icons/monorise/monorise.svg", "Monorise (ciemny)"],
            ["../icons/monorise/monorise-light.svg", "Monorise (jasny)"],
            ["../icons/monorise/monorise-mark.svg", "Monorise (sam znak)"],
          ])}
        </section>

        <section class="section">
          <div class="sec-head"><h2>Banery</h2></div>
          <div class="banners">
            <div class="banner-row anim" style="--i:2">
              <img src="../icons/monorise/monorise-wordmark.svg" alt="Monorise Team dark">
              <a class="btn" href="../icons/monorise/monorise-wordmark.svg" download>↓ SVG (dark)</a>
            </div>
            <div class="banner-row anim" style="--i:3">
              <img src="../icons/monorise/monorise-wordmark-light.svg" alt="Monorise Team light">
              <a class="btn" href="../icons/monorise/monorise-wordmark-light.svg" download>↓ SVG (light)</a>
            </div>
          </div>
        </section>
      `,
    }),
  );

  // 3. Podstrona: Portal & Toolbox (zero kart!)
  write(
    "pages/suite.html",
    layout({
      title: "Portal & Toolbox",
      active: "suite",
      depth: 1,
      body: `
        <div class="hero anim" style="--i:0">
          <div>
            <div class="eyebrow">Aplikacje platformowe</div>
            <h1>Portal &amp; Toolbox</h1>
          </div>
          ${surfaceSwitch}
        </div>

        <section class="section">
          <div class="sec-head"><h2>Ciemne kafle</h2></div>
          <div class="gallery">
            ${specimen("../icons/monorise/monorise.svg", "Monorise", { size: 156, i: 1 })}
            ${specimen("../icons/monorise/monorise-portal.svg", "monorise-portal.svg", { size: 156, i: 2 })}
            ${specimen("../icons/monorise/monorise-toolbox.svg", "monorise-toolbox.svg", { size: 156, i: 3 })}
          </div>
        </section>

        <section class="section">
          <div class="sec-head"><h2>Jasne kafle</h2></div>
          <div class="gallery">
            ${specimen("../icons/monorise/monorise-light.svg", "Monorise", { size: 156, i: 1 })}
            ${specimen("../icons/monorise/monorise-portal-light.svg", "monorise-portal-light.svg", { size: 156, i: 2 })}
            ${specimen("../icons/monorise/monorise-toolbox-light.svg", "monorise-toolbox-light.svg", { size: 156, i: 3 })}
          </div>
        </section>

        <section class="section">
          <div class="sec-head"><h2>Bez kafla (mark)</h2></div>
          <div class="gallery">
            ${specimen("../icons/monorise/monorise-mark.svg", "monorise-mark.svg", { size: 148, i: 1 })}
            ${specimen("../icons/monorise/monorise-portal-mark.svg", "monorise-portal-mark.svg", { size: 148, i: 2 })}
            ${specimen("../icons/monorise/monorise-toolbox-mark.svg", "monorise-toolbox-mark.svg", { size: 148, i: 3 })}
          </div>
        </section>

        <section class="section">
          <div class="sec-head"><h2>Eksport</h2></div>
          ${exportBar("st", [
            ["../icons/monorise/monorise-portal.svg", "Portal (ciemny)"],
            ["../icons/monorise/monorise-portal-light.svg", "Portal (jasny)"],
            ["../icons/monorise/monorise-toolbox.svg", "Toolbox (ciemny)"],
            ["../icons/monorise/monorise-toolbox-light.svg", "Toolbox (jasny)"],
          ])}
        </section>
      `,
    }),
  );

  // 4. Podstrona: Produkty (wszystkie, bez kart!)
  const packsHtml = variants
    .map(
      (v, vi) => `
      <section class="section">
        <div class="sec-head"><h2>Pakiet: ${v[0].toUpperCase() + v.slice(1)}</h2></div>
        <div class="gallery">
          ${products
            .map(
              (pr, pi) => `
            <a class="item anim" style="--i:${vi + pi}" href="./products/${pr.slug}.html">
              <img src="../icons/products/${pr.slug}/${pr.slug}-${v}.svg" width="116" height="116" alt="${pr.name}">
              <div class="cap"><span>${pr.name}</span></div>
            </a>`,
            )
            .join("")}
        </div>
      </section>`,
    )
    .join("");

  write(
    "pages/products.html",
    layout({
      title: "Produkty",
      active: "products",
      depth: 1,
      subtabs: productSubtabs(1, "all"),
      body: `
        <div class="hero anim" style="--i:0">
          <div>
            <div class="eyebrow">Pakiet aplikacji</div>
            <h1>Produkty Monorise</h1>
          </div>
          ${surfaceSwitch}
        </div>
        ${packsHtml}
      `,
    }),
  );

  // 5. Dedykowane podstrony pojedynczych produktów (zero kart!)
  for (const pr of products) {
    const base = `../../icons/products/${pr.slug}/${pr.slug}`;
    write(
      `pages/products/${pr.slug}.html`,
      layout({
        title: pr.name,
        active: "products",
        depth: 2,
        subtabs: productSubtabs(2, pr.slug),
        body: `
          <div class="hero anim" style="--i:0">
            <div>
              <div class="eyebrow">Produkt Monorise</div>
              <h1>${pr.name}</h1>
            </div>
            ${surfaceSwitch}
          </div>

          <section class="section">
            <div class="sec-head"><h2>Warianty</h2></div>
            <div class="gallery">
              ${variants.map((v, i) => specimen(`${base}-${v}.svg`, v, { size: 118, i: i + 1 })).join("")}
            </div>
          </section>

          <section class="section">
            <div class="sec-head"><h2>Eksport</h2></div>
            ${exportBar(
              pr.slug,
              variants.map((v) => [`${base}-${v}.svg`, `${pr.name} (${v})`]),
            )}
          </section>
        `,
      }),
    );
  }

  // 5. Podstrona: Tapety
  const wallCards = Object.entries(wallpapers)
    .map(([theme, spec], idx) => {
      const label = themes[theme]?.label ?? theme;
      const origin =
        spec.origin === "recolor"
          ? `z ${themes[spec.from]?.label ?? spec.from}: odcień ${spec.hue}°`
          : "oryginał";
      return `
      <div class="wall anim" style="--i:${idx + 1}">
        <a class="shot" href="../wallpapers/${theme}.jpg" target="_blank" rel="noopener"><img src="../wallpapers/previews/${theme}.jpg" alt="Tapeta ${label}" loading="lazy" width="960" height="538"></a>
        <div class="cap"><strong>${label}</strong><span>${origin}</span><a href="../wallpapers/${theme}.jpg" download>↓ JPG</a></div>
      </div>`;
    })
    .join("");
  write(
    "pages/wallpapers.html",
    layout({
      title: "Tapety",
      active: "wallpapers",
      depth: 1,
      body: `
        <div class="hero anim" style="--i:0">
          <div>
            <div class="eyebrow">Tła aplikacji</div>
            <h1>Tapety</h1>
            <p class="lead">Tło aplikacji Monorise w każdym motywie (<code>@monorise-team/ui</code>, <code>AppBackdrop</code>). Nowe motywy liczy generator ze zdjęcia Moonlight.</p>
          </div>
        </div>

        <section class="section">
          <div class="walls">${wallCards}</div>
        </section>
      `,
    }),
  );

  return 5 + products.length;
}
