# SPEC-20261211-0904: site share donate pwa

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-11 09:04
**Activated:** 2026-12-12 14:39
**Completed:** 2026-12-12 15:18
**Paused at:** —
**Final commit:** `b220595`
**Keywords:** about, donate, ko-fi, github-sponsors, share, open-graph, satori, pwa, offline
**Features:** web/shell
**Branch:** feat/site-share-pwa
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 1 (2026-12-11)
**Summary:** Site shell features: About page, Share button with Open Graph preview images rendered at build time, and offline PWA install.

## Goal

Make the site shareable and installable without a backend, while staying ad-free and tracker-free (P-4, P-5, P-6).

## Scope

**IN:**
- About page: who made it, sources, "spotted an error?" link to GitHub issues
- Share button: Web Share API on mobile, copy-to-clipboard fallback, URL = current scenario state
- Open Graph/Twitter meta on every page, 1200×630 images rendered at build time with Satori (no text that is not from en.json)
- PWA via @vite-pwa/astro: manifest, icons, service worker precaching; works offline after first visit

**OUT:**
- Per-scenario dynamic OG images (needs a Worker; not in Phase 1)
- Paid tier / checkout (Monetization ideas, not committed)
- Donate links: moved to SPEC-20261212-1448-site-donate (user, 2026-12-12 14:33: "pode fazer sem a doação")

## Invariants

- ALWAYS the shared URL reproduces the sender's state (P-4)

## Implementation

OG images generated per page and per destination preset in the build step. Service worker uses precache for the shell and stale-while-revalidate for pages.

### Data model

| Entity | Fields / change |
|---|---|
| — | no data change |

## Risks

- Stale service worker serving old physics — mitigation: auto-update with versioned precache.

## Success signals

- A shared link opens on another phone with the same scenario and a proper preview card in chat apps.

## Acceptance criteria

- [x] About page renders with a working GitHub issues link (2026-12-12 15:17, commit `b220595`, verify: exit 0) | verify: `cd web && npx playwright test shell --grep about`
- [x] Share copies a URL that restores the same scenario (2026-12-12 15:18, commit `b220595`, verify: exit 0) | verify: `cd web && npx playwright test shell --grep share`
- [x] Every page has og:title, og:description and a 1200×630 og:image (2026-12-12 15:18, commit `b220595`, verify: exit 0) | verify: `cd web && npx playwright test shell --grep og-meta`
- [x] After one visit, reloading `/en/` offline works (2026-12-12 15:18, commit `b220595`, verify: exit 0) | verify: `cd web && npx playwright test shell --grep offline`
