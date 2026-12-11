# Feature: web/shell

**Keywords:** astro, layout, theme, dark-mode, tailwind, radix, react-islands, playwright, smoke, 360px
**Main files:**
  - web/src/layouts/Base.astro
  - web/src/components/ThemeToggle.tsx
  - web/src/styles/global.css
  - web/astro.config.mjs
  - web/tests/smoke.spec.ts
  - web/playwright.config.ts
**Summary:** Static Astro 7 site shell in `web/`: base layout (skip link, canonical, header, footer slot), persisted light/dark theme, Tailwind 4 + Radix, and the Playwright smoke suite at 360×740.

## Specs for this feature
### Completed
- SPEC-20261211-0904-web-scaffold | 2026-12-11 | `53a28db` | Web scaffold: Astro + TS, i18n, theme, tests, CI
### Planned (future/)
- SPEC-20261211-0904-site-share-donate-pwa | About, donate, share/OG, PWA | Phase 1
- SPEC-20261211-0904-phase1-launch | Domains, analytics, Lighthouse, production deploy check | Phase 1

## Current state
`output: "static"`, `trailingSlash: "always"`, TS `strictest`, React islands via @astrojs/react. `Base.astro` takes `locale` (+ optional title/description) and renders all text through Paraglide. Theme: inline head script sets `html[data-theme]` from `localStorage.theme` or `prefers-color-scheme` before paint; `ThemeToggle` (Radix Switch, `client:load`, label passed as prop) writes it back. Tailwind dark variant keys on `[data-theme=dark]`. Smoke tests: redirect, no horizontal scroll at 360 px, theme persists, no cookies; `BASE_URL=<url> npm run e2e` runs them against a deployed site.

## Active architectural decisions
- DEC-20261211-1338-theme-attr [active] (SPEC-20261211-0904-web-scaffold) — theme is a `data-theme` attribute set by an inline script before paint (no flash), choice in localStorage only (P-5).
- DEC-20261211-1338-islands-get-props [active, narrowed] (SPEC-20261211-0904-web-scaffold) — simple islands (e.g. ThemeToggle) receive translated strings as props from Astro. Superseded for rich islands by DEC-20261211-1510-islands-import-messages (docs/features/web/scenarios.md): those import Paraglide `m` and take `locale` as a prop.

## Alternatives considered and rejected
- SPEC-20261211-0904-web-scaffold | i18n auto-redirect (`redirectToDefaultLocale: true`) — rejected at 2026-12-11 13:38. It conflicts with the required root index page; own `src/pages/index.astro` + `_redirects` instead.

## Gotchas
- SPEC-20261211-0904-web-scaffold | Clicks before `astro-island` hydration are lost on real networks (2026-12-11 13:38) — tests wait for `astro-island[ssr]` count 0 before interacting.
- SPEC-20261211-0904-web-scaffold | `astro preview` (Astro 7) refuses to start when another preview holds the lock (2026-12-11 13:38) — Playwright uses port 4329 with `--ignore-lock`.
