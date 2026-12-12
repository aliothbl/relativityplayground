# Journal — SPEC-20261211-0904

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-12 15:18
**Where I am:** done. About page, header Share button, OG meta and per-page 1200×630 images (Satori + resvg), and an offline PWA (@vite-pwa/astro 2) are delivered. All 4 criteria are verified. Donations were split out to SPEC-20261212-1448-site-donate (user quote in the LOG).
**Next step:** close, PR, merge after CI
**Last decision:** 15:17 — one OG image per page, header Share, manual registerSW.js (see LOG)
**Current blocker:** none
**On resume, read:** main.md; docs/features/web/shell.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | Scope split (donations out) | done | 2026-12-12 14:48 |
| 2 | About, Share, OG, PWA + tests | done | 2026-12-12 15:17 |
| 3 | Close, PR, merge | in progress | 2026-12-12 15:20 |

### Confirmed facts
- fact: check 0 errors, lint clean, vitest 685, Playwright 80/80 at b220595.
- fact: the precache is 58 entries / ~2.1 MB, including the 3D chunk.

### Key user answers
- "pode fazer sem a doação" (2026-12-12 14:33): donations moved to SPEC-20261212-1448-site-donate.

### Side items
- lib-docs-release was closed and merged in PR #19 (docs live, 0.1.0 on PyPI).

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-12 14:39 — [activation] SPEC activated (branch feat/site-share-pwa, base main)

## 2026-12-12 14:50 — [decision] Donations moved out to SPEC-20261212-1448-site-donate

User (2026-12-12 14:33): "pode fazer sem a doação". Before that, at 14:33: "Acho que não vou fazer por agora a doacao".
Contract change: the donate scope item, the donate criterion, the donate invariant and the platform-choice risk were removed. They now live in the future SPEC SPEC-20261212-1448-site-donate (draft, size S, program relativity-playground). phase1-launch now also depends on site-donate, because its "Donation links resolve" criterion still stands. Remaining here: About, Share, OG meta/images, PWA offline (4 criteria).
⎿ commit fe409c0+dirty · 3 files changed, 3 insertions(+), 68 deletions(-)

## 2026-12-12 15:17 — [decision] Shell implementation choices: one OG image per page, header Share, manual SW registration

- OG images: one 1200×630 PNG per page (`/og/<locale>/<page>.png`, a static endpoint using Satori, resvg and Inter woff from @fontsource). There is no image per destination preset: pages are static and the scenario state lives in the query string, so a shared link cannot pick a different og:image. Per-scenario OG is already OUT (needs a Worker). The image text comes only from en.json (site_name + page title/description). The layout is top-down with explicit widths, because Satori under-measured wrapped text with space-between and the Fabric description overflowed.
- Share: one button in the header on every page. It uses navigator.share where it exists (AbortError ignored), otherwise it copies location.href to the clipboard with a role=status message. location.href always carries the state (replaceState, P-4).
- PWA: @vite-pwa/astro 2.0.5 (named export AstroPWAIntegration). The `workbox` option is deprecated, so `generateSW` is used. injectRegister "script" emits /registerSW.js, but the integration does not inject it into Astro pages, so Base.astro loads it. Every html/js/css/svg/png/woff2 file is precached except og/** (~2.1 MB, 58 entries), with autoUpdate, clientsClaim, skipWaiting and cleanupOutdatedCaches (versioned precache, so a deploy replaces stale physics). experimental.directoryAndTrailingSlashHandler is on, because URLs end in "/".
- Icons: scripts/make-icons.mjs renders one SVG to 192/512/maskable-512/apple-touch PNGs plus favicon.svg. The outputs are committed.
Verified: check 0 errors, lint clean, vitest 685, Playwright 80/80 (new tests/shell.spec.ts: about, share, og-meta, offline, manifest).
⎿ commit b220595

## 2026-12-12 15:18 — [note] verify: 4/4 criteria passed (commit `b220595`)

- PASS: About page renders with a working GitHub issues link | veri…
- PASS: Share copies a URL that restores the same scenario | verify…
- PASS: Every page has og:title, og:description and a 1200×630 og:i…
- PASS: After one visit, reloading `/en/` offline works | verify: `…

## 2026-12-12 15:18 — [completion] About, Share, Open Graph images and offline PWA delivered

All 4 criteria are verified by the verify gate: about, share, og-meta and offline in tests/shell.spec.ts. Donations are out of this SPEC (SPEC-20261212-1448-site-donate). The docs/features/web/shell.md living memory is updated.
⎿ commit b220595+dirty · 3 files changed, 55 insertions(+), 20 deletions(-)
