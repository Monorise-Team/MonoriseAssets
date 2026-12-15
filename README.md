# MonoriseIcons

Ikony i znaki Monorise oraz produktów w jednym miejscu. Generatory tworzą SVG, PNG i manifest, a podgląd dla zespołu jest na **https://monorise-team.github.io/MonoriseIcons/**.

## Co tu jest

| Ścieżka | Zawartość |
| --- | --- |
| `generators/products.mjs` | Ikony produktów, motywy kolorystyczne (`themes`) i domyślny motyw produktu (`defaultThemes`) |
| `generators/monorise.mjs` | Znak Monorise (M), MonorisePortal (P), MonoriseToolbox (T) i baner z napisem |
| `generators/pages.mjs` | Strony podglądu: `index.html` i `pages/` |
| `generators/manifest.mjs` | `icons/manifest.json` dla innych repozytoriów |
| `icons/products/<produkt>/<produkt>-<wariant>.svg` | Warianty: `brand` (domyślny motyw produktu), `mono`, `moonlight`, `amethyst`, `emerald`, `ruby`, `gold` |
| `icons/monorise/*.svg` | Kafel ciemny i jasny, sam znak, baner `monorise-wordmark` |
| `icons/png/**` | PNG 180 i 512 px dla wariantu `brand` produktów i kafli Monorise |

Domyślne motywy produktów: AvenMail moonlight, FynraFinance emerald, HiraHR amethyst, KivoTasks ruby, TimoTime gold.

## Jak to trafia do aplikacji

1. Zmieniasz generator w pull requeście. Workflow `Icons` buduje ikony i dopisuje je do pull requestu commitem automatu.
2. Po scaleniu workflow publikuje podgląd na GitHub Pages.
3. MonoriseShared codziennie pobiera `icons/` do `@monorise-team/ui` (komponenty ikon, favikony) i `@monorise-team/tokens` (domyślny motyw produktu). Produkty dostają nowe ikony razem z aktualizacją bibliotek `@monorise-team/*`.

## Praca lokalna

```bash
pnpm install
pnpm dev
```

Podgląd działa na http://127.0.0.1:4173. Przycisk „Przeładuj ikony” (skrót R) przebudowuje SVG i strony bez przeładowania. Pozostałe polecenia:

- `pnpm generate`: SVG, manifest i strony,
- `pnpm build`: do tego PNG i sprawdzenie manifestu (PNG i tak przebuduje CI),
- `pnpm check`: sprawdzenie manifestu.

Zasady pracy dla ludzi i agentów AI: [AGENTS.md](AGENTS.md).
