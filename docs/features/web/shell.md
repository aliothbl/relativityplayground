# Feature: web/shell

**Keywords:** astro, layout, theme, dark-mode, tailwind, radix, react-islands, playwright, smoke, 360px, about, share, open-graph, satori, pwa, offline, service-worker, donate, ko-fi, paypal
**Arquivos principais:** web/src/layouts/Base.astro, web/src/components/ThemeToggle.tsx, web/src/styles/global.css, web/astro.config.mjs, web/tests/smoke.spec.ts, web/playwright.config.ts, web/src/lib/pages.ts, web/src/lib/og.ts, web/src/lib/og-size.ts, web/src/pages/og/[locale]/[page].png.ts, web/src/components/shell/ShareButton.tsx, web/src/pages/[...locale]/about/index.astro, web/scripts/make-icons.mjs, web/public/icons/**, web/public/favicon.svg, web/tests/shell.spec.ts, web/src/lib/donate.ts
**Resumo:** Static Astro 7 site shell in `web/`: base layout (skip link, canonical, header, footer slot), persisted light/dark theme, Tailwind 4 + Radix, and the Playwright smoke suite at 360×740.

## Regras vigentes

- **requires-it-renders-og-type** — `Base.astro` requires `page: PageId` (`lib/pages.ts`: home, space-trip, gravity-clocks, spacetime-fabric, about). It renders og:type/site_name/title/description/url/locale/image (absolute on `site`, 1200×630, alt from `og_alt`), twitter summary_large_image, theme-color, favicon.svg, the apple-touch icon, `/manifest.webmanifest` and `<script src="/registerSW.js">`. A new page must add its id to `PAGE_IDS` and `pageText`; that also gives it an OG image.
- **og-images-static-endpoint-that** — OG images: `pages/og/[locale]/[page].png.ts` is a static endpoint that calls `renderOgImage` (Satori → SVG → resvg PNG, Inter woff from @fontsource read via createRequire, build-time Node only). The text comes only from en.json. There is one image per page, not per scenario: the state is in the query string, and per-scenario OG needs a Worker (OUT). Gotcha: Satori under-measures wrapped text in a `space-between` column, so the layout is top-down with explicit widths.
- **share-sharebutton-navigator-share-location** — Share: `ShareButton` (`client:load`, header, every page) uses `navigator.share` when present (AbortError means the user cancelled), otherwise it copies `location.href` to the clipboard with a role=status message ("Link copied"). The URL carries the scenario state because the islands write it with replaceState (P-4).
- **about-page-who-made-it** — About page `/<locale>/about/` (footer link): who made it, sources (library + constants), "Spotted an error?" link to GitHub issues. The URLs are in `lib/pages.ts`.
- **pwa-2-x-astro-config** — PWA: `@vite-pwa/astro` 2.x (`AstroPWAIntegration`, named export) in astro.config.mjs. The manifests come per locale from the JSON files (`lib/manifest.ts`; en at /manifest.webmanifest with start_url `/`, SPEC i18n-en-unprefixed). Use the `generateSW` option, not the deprecated `workbox`. Gotcha: `injectRegister: "script"` emits /registerSW.js, but nothing injects it into Astro pages, so Base loads it. Everything except og/** is precached (~2.1 MB, 58 entries, includes the 3D chunk), with autoUpdate, clientsClaim, skipWaiting and cleanupOutdatedCaches; `experimental.directoryAndTrailingSlashHandler` maps `/` and `/pt/`-style directory URLs to their index.html. Icons: `node scripts/make-icons.mjs` (one SVG → 192/512/maskable/apple-touch; outputs committed).
- **donate-holds-donate-url-donate** — Donate (SPEC-20261212-1448-site-donate): `lib/donate.ts` holds `DONATE_URL` = https://ko-fi.com/relativityplayground (Ko-fi only; owner's account, payments via PayPal, Stripe optional and needs no site change) and `DONATE_LINK` (href, target _blank, rel "noopener noreferrer"). Footer (`footer-donate`, "Support the site on Ko-fi", after About with a "·") and Space Trip results card (`results-donate`, after the Why? drawer). Both carry an sr-only "(opens in a new tab)". Plain links only: never a popup, widget, embed or cookie (P-5). Gotcha: ko-fi.com answers every automated client (curl, headless Chromium) with a Cloudflare challenge (403 "Just a moment…"), even for missing pages, so tests check our hrefs (`donate`, `donate-live` with BASE_URL), never Ko-fi itself; the `donate` e2e routes ko-fi.com to a stub to assert the new tab opens.
- **language-combo-row-per-locale** — Language combo row and per-locale manifests: see docs/features/web/i18n.md (SPEC-20261213-1316-i18n-pt-routing). Base also sets `<html lang>` from `LANG_TAG` and `og:locale` from `OG_LOCALE`; `noindex` is automatic for non-public locales.
- **tests-about-share-og-meta** — Tests `shell.spec.ts`: about, share (navigator.share stubbed undefined, clipboard permission, copied URL reopens the same Fabric launch), og-meta (every page, PNG header 1200×630), offline (wait for the SW controller, setOffline, reload /en/ and /en/about/), manifest.

## Decisões arquiteturais ativas

- **theme-attr** — theme is a `data-theme` attribute set by an inline script before paint (no flash), choice in localStorage only (P-5). (SPEC-20261211-0904-web-scaffold)
- **islands-get-props** — (narrowed) simple islands (e.g. ThemeToggle) receive translated strings as props from Astro. Superseded for rich islands by DEC-20261211-1510-islands-import-messages (docs/features/web/scenarios.md): those import Paraglide `m` and take `locale` as a prop. (SPEC-20261211-0904-web-scaffold)

## Gotchas

- **clicks-before-astro-island-hydration** — Clicks before astro-island hydration are lost on real networks: tests wait for `astro-island[ssr]` count 0 before interacting. (SPEC-20261211-0904-web-scaffold)
- **astro-preview-refuses-start-when** — astro preview (Astro 7) refuses to start when another preview holds the lock: Playwright uses port 4329 with `--ignore-lock`. (SPEC-20261211-0904-web-scaffold)

## Alternativas consideradas e rejeitadas

- **i18n-auto-redirect** — i18n auto-redirect (redirectToDefaultLocale: true): It conflicts with the required root index page; own `src/pages/index.astro` + `_redirects` instead. (SPEC-20261211-0904-web-scaffold)

## Estado atual

`output: "static"`, `trailingSlash: "always"`, TS `strictest`, React islands via @astrojs/react. `Base.astro` takes `locale` (+ optional title/description) and renders all text through Paraglide. Theme: inline head script sets `html[data-theme]` from `localStorage.theme` or `prefers-color-scheme` before paint; `ThemeToggle` (Radix Switch, `client:load`, label passed as prop) writes it back. Tailwind dark variant keys on `[data-theme=dark]`. Smoke tests: redirect, no horizontal scroll at 360 px, theme persists, no cookies; `BASE_URL=<url> npm run e2e` runs them against a deployed site.

**Shell features (SPEC-20261211-0904-site-share-donate-pwa):**
