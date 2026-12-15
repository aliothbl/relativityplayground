# Feature: web/shell

**Keywords:** astro, layout, theme, dark-mode, tailwind, radix, react-islands, playwright, smoke, 360px, about, share, open-graph, satori, pwa, offline, service-worker, donate, ko-fi, paypal
**Main files:**
  - web/src/layouts/Base.astro
  - web/src/components/ThemeToggle.tsx
  - web/src/styles/global.css
  - web/astro.config.mjs
  - web/tests/smoke.spec.ts
  - web/playwright.config.ts
  - web/src/lib/pages.ts, web/src/lib/og.ts, web/src/lib/og-size.ts, web/src/pages/og/[locale]/[page].png.ts
  - web/src/components/shell/ShareButton.tsx, web/src/pages/[...locale]/about/index.astro
  - web/scripts/make-icons.mjs, web/public/icons/*, web/public/favicon.svg
  - web/tests/shell.spec.ts
  - web/src/lib/donate.ts
**Summary:** Static Astro 7 site shell in `web/`: base layout (skip link, canonical, header, footer slot), persisted light/dark theme, Tailwind 4 + Radix, and the Playwright smoke suite at 360×740.

## Specs for this feature
### Completed
- SPEC-20261211-0904-web-scaffold | 2026-12-11 | `53a28db` | Web scaffold: Astro + TS, i18n, theme, tests, CI
- SPEC-20261211-0904-phase1-launch | 2026-12-13 | `e041f9b` | Phase 1 launch: domains, analytics, Lighthouse gate (see infra.md)
- SPEC-20261212-1448-site-donate | 2026-12-13 | `c964095` | Ko-fi donate links in the footer and on the results card
- SPEC-20261213-1316-i18n-pt-routing | 2026-12-13 | `da4ce11` | Language switcher row, per-locale manifest, lang/og:locale/noindex per locale in Base
- SPEC-20261213-1316-i18n-pt-review | 2026-12-13 | `fc81cb9` | Language switcher becomes a combo (select); pt public
- SPEC-20261213-1734-i18n-en-unprefixed | 2026-12-14 | `1f932a8` | English at unprefixed URLs (one [...locale] tree), old /en/ URLs 301 with query, root = English home with first-visit detection
- SPEC-20261214-1115-lab-engine | 2026-12-14 | (merge commit) | PageId "lab" (OG image + meta) for the noindex /lab/ trail page
- SPEC-20261214-1115-lab-train-light | 2026-12-14 | (merge commit) | PageId "lab-train-light" (OG image + meta)
- SPEC-20261214-1115-lab-light-clock | 2026-12-14 | (merge commit) | PageId "lab-light-clock"; shell.spec share/donate compare URL paths (replaceState race under full-suite load)
- SPEC-20261214-1115-lab-simultaneity | 2026-12-14 | (merge commit) | PageId "lab-simultaneity" (noindex until lab-3b-launch)
- SPEC-20261214-1115-lab-twins-live | 2026-12-15 | (merge commit) | PageId "lab-twins-live" (noindex until lab-3b-launch)
- SPEC-20261214-1115-lab-minkowski | 2026-12-15 | (merge commit) | PageId "lab-minkowski" (noindex until lab-3b-launch)
### Planned (future/)

## Current state
`output: "static"`, `trailingSlash: "always"`, TS `strictest`, React islands via @astrojs/react. `Base.astro` takes `locale` (+ optional title/description) and renders all text through Paraglide. Theme: inline head script sets `html[data-theme]` from `localStorage.theme` or `prefers-color-scheme` before paint; `ThemeToggle` (Radix Switch, `client:load`, label passed as prop) writes it back. Tailwind dark variant keys on `[data-theme=dark]`. Smoke tests: redirect, no horizontal scroll at 360 px, theme persists, no cookies; `BASE_URL=<url> npm run e2e` runs them against a deployed site.

**Shell features (SPEC-20261211-0904-site-share-donate-pwa):**
- `Base.astro` requires `page: PageId` (`lib/pages.ts`: home, space-trip, gravity-clocks, spacetime-fabric, about). It renders og:type/site_name/title/description/url/locale/image (absolute on `site`, 1200×630, alt from `og_alt`), twitter summary_large_image, theme-color, favicon.svg, the apple-touch icon, `/manifest.webmanifest` and `<script src="/registerSW.js">`. A new page must add its id to `PAGE_IDS` and `pageText`; that also gives it an OG image.
- OG images: `pages/og/[locale]/[page].png.ts` is a static endpoint that calls `renderOgImage` (Satori → SVG → resvg PNG, Inter woff from @fontsource read via createRequire, build-time Node only). The text comes only from en.json. There is one image per page, not per scenario: the state is in the query string, and per-scenario OG needs a Worker (OUT). Gotcha: Satori under-measures wrapped text in a `space-between` column, so the layout is top-down with explicit widths.
- Share: `ShareButton` (`client:load`, header, every page) uses `navigator.share` when present (AbortError means the user cancelled), otherwise it copies `location.href` to the clipboard with a role=status message ("Link copied"). The URL carries the scenario state because the islands write it with replaceState (P-4).
- About page `/<locale>/about/` (footer link): who made it, sources (library + constants), "Spotted an error?" link to GitHub issues. The URLs are in `lib/pages.ts`.
- PWA: `@vite-pwa/astro` 2.x (`AstroPWAIntegration`, named export) in astro.config.mjs. The manifests come per locale from the JSON files (`lib/manifest.ts`; en at /manifest.webmanifest with start_url `/`, SPEC i18n-en-unprefixed). Use the `generateSW` option, not the deprecated `workbox`. Gotcha: `injectRegister: "script"` emits /registerSW.js, but nothing injects it into Astro pages, so Base loads it. Everything except og/** is precached (~2.1 MB, 58 entries, includes the 3D chunk), with autoUpdate, clientsClaim, skipWaiting and cleanupOutdatedCaches; `experimental.directoryAndTrailingSlashHandler` maps `/` and `/pt/`-style directory URLs to their index.html. Icons: `node scripts/make-icons.mjs` (one SVG → 192/512/maskable/apple-touch; outputs committed).
- Donate (SPEC-20261212-1448-site-donate): `lib/donate.ts` holds `DONATE_URL` = https://ko-fi.com/relativityplayground (Ko-fi only; owner's account, payments via PayPal, Stripe optional and needs no site change) and `DONATE_LINK` (href, target _blank, rel "noopener noreferrer"). Footer (`footer-donate`, "Support the site on Ko-fi", after About with a "·") and Space Trip results card (`results-donate`, after the Why? drawer). Both carry an sr-only "(opens in a new tab)". Plain links only: never a popup, widget, embed or cookie (P-5). Gotcha: ko-fi.com answers every automated client (curl, headless Chromium) with a Cloudflare challenge (403 "Just a moment…"), even for missing pages, so tests check our hrefs (`donate`, `donate-live` with BASE_URL), never Ko-fi itself; the `donate` e2e routes ko-fi.com to a stub to assert the new tab opens.
- Language combo row and per-locale manifests: see docs/features/web/i18n.md (SPEC-20261213-1316-i18n-pt-routing). Base also sets `<html lang>` from `LANG_TAG` and `og:locale` from `OG_LOCALE`; `noindex` is automatic for non-public locales.
- Tests `shell.spec.ts`: about, share (navigator.share stubbed undefined, clipboard permission, copied URL reopens the same Fabric launch), og-meta (every page, PNG header 1200×630), offline (wait for the SW controller, setOffline, reload /en/ and /en/about/), manifest.

## Active architectural decisions
- DEC-20261211-1338-theme-attr [active] (SPEC-20261211-0904-web-scaffold) — theme is a `data-theme` attribute set by an inline script before paint (no flash), choice in localStorage only (P-5).
- DEC-20261211-1338-islands-get-props [active, narrowed] (SPEC-20261211-0904-web-scaffold) — simple islands (e.g. ThemeToggle) receive translated strings as props from Astro. Superseded for rich islands by DEC-20261211-1510-islands-import-messages (docs/features/web/scenarios.md): those import Paraglide `m` and take `locale` as a prop.

## Alternatives considered and rejected
- SPEC-20261211-0904-web-scaffold | i18n auto-redirect (`redirectToDefaultLocale: true`) — rejected at 2026-12-11 13:38. It conflicts with the required root index page; own `src/pages/index.astro` + `_redirects` instead.

## Gotchas
- SPEC-20261211-0904-web-scaffold | Clicks before `astro-island` hydration are lost on real networks (2026-12-11 13:38) — tests wait for `astro-island[ssr]` count 0 before interacting.
- SPEC-20261211-0904-web-scaffold | `astro preview` (Astro 7) refuses to start when another preview holds the lock (2026-12-11 13:38) — Playwright uses port 4329 with `--ignore-lock`.
