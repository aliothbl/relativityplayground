# SPEC-20261211-0904: web scaffold

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-11 09:04
**Activated:** 2026-12-11 11:33
**Completed:** 2026-12-11 13:41
**Paused at:** —
**Final commit:** `6c5b203`
**Keywords:** astro, typescript, react, tailwind, radix, paraglide, i18n, theme, vitest, playwright, cloudflare-pages, ci
**Features:** web/shell, web/i18n, infra
**Branch:** feat/web-scaffold
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 1 (2026-12-11)
**Summary:** Website skeleton in `web/`: Astro + TypeScript with React islands, English i18n scaffolding, base layout with light/dark theme, test tooling, CI and Cloudflare Pages deploy from `main`.

## Goal

Give every later Phase 1 SPEC a working site to build on: typed, translated from the first string (P-3), mobile-first (P-6), tested and deployed on every push to `main`.

## Scope

**IN:**
- `web/` Astro + TypeScript strict, React integration, Tailwind CSS, Radix UI primitives available
- Paraglide JS with messages in `web/src/i18n/en.json`; Astro i18n routing with `/en/` (root redirects to `/en/`); number formatting helper over `Intl.NumberFormat`
- Base layout: header, main, footer slot; light/dark theme (system default, toggle, choice persisted locally); portrait at 360 px
- Lint (ESLint with a no-literal-string rule for TSX), `astro check`, Vitest and Playwright configured, one smoke test
- GitHub Actions web job (lint, check, unit, build, smoke); Cloudflare Pages project deploying `main`, previews on PRs
- `commands` in `docs/.spec-system.json` filled with the real web commands

**OUT:**
- Physics mirror (web-physics-mirror), scenarios (space-trip-*)
- About, donate, share/OG, PWA (site-share-donate-pwa)
- Domains, DNS, redirect, analytics (phase1-launch); pt/es content (Phase 4)

## Invariants

- NEVER a user-facing literal string in components or pages; ALWAYS a message key (P-3)
- NEVER cookies or third-party trackers (P-5)

## Implementation

Static output (no SSR adapter). Package manager: npm (confirm at activation). Theme via a `data-theme` attribute set before paint to avoid a flash. Paraglide compiles messages to tree-shaken functions.

### Data model

| Entity | Fields / change |
|---|---|
| `web/src/i18n/en.json` | flat message keys, ICU-style params |

## Risks

- Paraglide's default message path differs from the spec's `src/i18n/en.json` — mitigation: configure the inlang project path; record the decision.
- Literal-string lint misses `.astro` templates — mitigation: also grep built HTML in the smoke test for text not present in en.json.

## Success signals

- The next SPEC starts by adding a page or island, not by configuring tooling.

## Acceptance criteria

- [x] Type check and build pass (2026-12-11 12:39, commit `64bf1ed`, verify: exit 0) | verify: `cd web && npm ci && npm run check && npm run build`
- [x] Lint passes, including the no-literal-string rule (2026-12-11 12:39, commit `64bf1ed`, verify: exit 0) | verify: `cd web && npm run lint`
- [x] Smoke: `/` redirects to `/en/`, page renders at 360×740 without horizontal scroll, theme toggle switches and persists across reload (2026-12-11 12:39, commit `64bf1ed`, verify: exit 0) | verify: `cd web && npx playwright test smoke`
- [x] A PR gets a working Cloudflare preview URL (Workers Builds) | evidence: manual @aliothbl (2026-12-11 13:38, commit `53a28db`, evidence: Preview https://feat-web-scaffold-relativityplayground.alioth-latour.workers.dev (Workers Builds check success on PR #3): / → 301 /en/, /en/ 200, no cookies; Playwright smoke 4/4 with BASE_URL)
- [x] Manifest `commands` (test, typecheck, lint, dev, e2e) are filled and each runs at the repo root (2026-12-11 12:39, commit `64bf1ed`, verify: exit 0) | verify: `node -e "const c=require('./docs/.spec-system.json').commands;for(const k of ['test','typecheck','lint','dev','e2e'])if(!c[k])throw k"`
