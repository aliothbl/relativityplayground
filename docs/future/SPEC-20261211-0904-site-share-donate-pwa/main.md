# SPEC-20261211-0904: site share donate pwa

**Status:** draft
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-11 09:04
**Activated:** —
**Completed:** —
**Paused at:** —
**Final commit:** —
**Keywords:** about, donate, ko-fi, github-sponsors, share, open-graph, satori, pwa, offline
**Features:** web/shell
**Branch:** —
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 1 (2026-12-11)
**Summary:** Site shell features: About page, donate links (Ko-fi and GitHub Sponsors) in the footer and on the results card, Share button with Open Graph preview images rendered at build time, and offline PWA install.

## Goal

Make the site shareable, installable and fundable without a backend, while staying ad-free and tracker-free (P-4, P-5, P-6).

## Scope

**IN:**
- About page: who made it, sources, "spotted an error?" link to GitHub issues
- Donate links (Ko-fi, GitHub Sponsors) in the footer and on the results card; plain links, never a popup
- Share button: Web Share API on mobile, copy-to-clipboard fallback, URL = current scenario state
- Open Graph/Twitter meta on every page, 1200×630 images rendered at build time with Satori (no text that is not from en.json)
- PWA via @vite-pwa/astro: manifest, icons, service worker precaching; works offline after first visit

**OUT:**
- Per-scenario dynamic OG images (needs a Worker; not in Phase 1)
- Paid tier / checkout (Monetization ideas, not committed)

## Invariants

- NEVER a popup, interstitial or cookie for donations (P-5)
- ALWAYS the shared URL reproduces the sender's state (P-4)

## Implementation

OG images generated per page and per destination preset in the build step. Service worker uses precache for the shell and stale-while-revalidate for pages.

### Data model

| Entity | Fields / change |
|---|---|
| — | no data change |

## Risks

- Donation platform choice still open (product spec asks Ko-fi alone vs both) — mitigation: confirm at activation; links are config values.
- Stale service worker serving old physics — mitigation: auto-update with versioned precache.

## Success signals

- A shared link opens on another phone with the same scenario and a proper preview card in chat apps.

## Acceptance criteria

- [ ] About page renders with a working GitHub issues link | verify: `cd web && npx playwright test shell --grep about`
- [ ] Donate links appear in the footer and on the results card and open in a new tab, no dialog | verify: `cd web && npx playwright test shell --grep donate`
- [ ] Share copies a URL that restores the same scenario | verify: `cd web && npx playwright test shell --grep share`
- [ ] Every page has og:title, og:description and a 1200×630 og:image | verify: `cd web && npx playwright test shell --grep og-meta`
- [ ] After one visit, reloading `/en/` offline works | verify: `cd web && npx playwright test shell --grep offline`
