# MonoriseAssets

Zasoby graficzne Monorise w jednym miejscu: ikony i znaki marki, tapety motywów, a wkrótce banery i inne obrazy. Generatory tworzą pliki i manifesty, `@monorise-team/ui` bierze je do aplikacji, a podgląd dla zespołu jest na **https://monorise-team.github.io/monorise-assets/**.

## Co tu jest

| Ścieżka | Zawartość |
| --- | --- |
| `generators/products.mjs` | Ikony produktów, motywy kolorystyczne (`themes`) i domyślny motyw produktu (`defaultThemes`) |
| `generators/monorise.mjs` | Znak Monorise (M), MonorisePortal (P), MonoriseToolbox (T) i baner z napisem |
| `generators/wallpapers.mjs` | Tapety motywów (`wallpapers`): oryginały i parametry przebarwienia nowych motywów |
| `generators/pages.mjs` | Strony podglądu: `index.html` i `pages/` |
| `generators/manifest.mjs` | `icons/manifest.json` dla innych repozytoriów |
| `icons/products/<produkt>/<produkt>-<wariant>.svg` | Warianty: `brand` (domyślny motyw produktu), `mono`, `moonlight`, `amethyst`, `emerald`, `ruby`, `gold` |
| `icons/products/<produkt>/<produkt>-app.svg`, `-app-foreground.svg`, `-app-notification.svg` | Ikona aplikacji na telefon: pełny kwadrat w kolorze `dd` motywu (iOS), przezroczysty pierwszy plan adaptacyjnej ikony Androida i biały kafel z wyciętą literą na pasek powiadomień Androida; w manifeście pole `app` ze ścieżkami, PNG i `backgroundColor` |
| `icons/monorise/*.svg` | Kafel ciemny i jasny, sam znak, baner `monorise-wordmark` |
| `icons/png/**` | PNG 180, 512 i 1024 px dla wariantu `brand` produktów i kafli Monorise oraz PNG ikon aplikacji (1024 px, a ikona powiadomień 96 px) |
| `wallpapers/<motyw>.jpg` | Tapeta 2560×1435 dla każdego motywu, `wallpapers/previews/` (960 px) i `wallpapers/manifest.json` |
| `scripts/site.mjs` | Składa stronę podglądu (`pnpm site` do `_site/`) |

Domyślne motywy produktów: AvenMail moonlight, FynraFinance emerald, HiraHR amethyst, KivoTasks ruby, TimoTime gold.

Tapety mono, moonlight, amethyst i emerald to gotowe zdjęcia doliny. Ruby, gold i każdy następny motyw generator liczy ze zdjęcia Moonlight: chłodne barwy dostają odcień motywu, ciepłe chmury zostają.

## Jak to trafia do aplikacji

1. Zmieniasz generator w pull requeście. Workflow `Assets` buduje zasoby i dopisuje je do pull requestu commitem automatu.
2. Po scaleniu repozytorium `monorise-team.github.io` w ciągu 15 minut publikuje nowy podgląd (od razu: `gh workflow run pages.yml -R Monorise-Team/monorise-team.github.io`).
3. MonoriseShared codziennie pobiera `icons/` i `wallpapers/` do `@monorise-team/ui` (komponenty ikon, favikony, tapety `AppBackdrop`) i `@monorise-team/tokens` (domyślny motyw produktu). Produkty dostają nowe zasoby razem z aktualizacją bibliotek `@monorise-team/*`. Strona monorise.studio (MonoriseWebsite) kopiuje znak i ikony produktów sama.

## Nowy rodzaj zasobów (banery, obrazy)

Nowy katalog obok `icons/` i `wallpapers/` (np. `banners/`) z własnym generatorem w `generators/`, plikiem `manifest.json` ze `schema`, stroną w `generators/pages.mjs`, wpisem w `scripts/check.mjs` i `scripts/site.mjs` oraz kopiowaniem w synchronizacji zasobów MonoriseShared.

## Praca lokalna

```bash
pnpm install
pnpm dev
```

Podgląd działa na http://127.0.0.1:4173. Przycisk „Przeładuj zasoby” (skrót R) przebudowuje SVG, tapety i strony bez przeładowania. Pozostałe polecenia:

- `pnpm generate`: SVG, tapety, manifesty i strony,
- `pnpm build`: do tego PNG i sprawdzenie manifestów (PNG i tak przebuduje CI),
- `pnpm check`: sprawdzenie manifestów,
- `pnpm site`: strona podglądu w `_site/`.

Zasady pracy dla ludzi i agentów AI: [AGENTS.md](AGENTS.md).
