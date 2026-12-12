# Journal — SPEC-20261211-0904

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-12 15:00
**Where I am:** Implementing on feat/site-share-pwa. Done (WIP commit): deps @vite-pwa/astro 2.0.5 (v2 = named export AstroPWAIntegration, unplugin-based), satori, @resvg/resvg-js, @fontsource/inter; en.json shell/share/about/og messages; src/lib/pages.ts (PAGE_IDS, pageText, ogImagePath, REPO/ISSUES/LIBRARY_DOCS urls); src/lib/og.ts (renderOgImage, Inter woff via createRequire); src/pages/og/[locale]/[page].png.ts.
**Next step:**
1. Base.astro: prop `page: PageId` → og:title/description/url/image (absolute, 1200×630, alt via og_alt), twitter summary_large_image, manifest link, theme-color, icons; footer link to /<locale>/about/; ShareButton island in header.
2. src/components/shell/ShareButton.tsx: navigator.share when present (ignore AbortError), else clipboard.writeText(location.href), aria-live status share_copied/share_failed.
3. src/pages/[locale]/about/index.astro (about_* messages, ISSUES_URL, REPO_URL, LIBRARY_DOCS_URL).
4. Icons: scripts/make-icons.mjs (resvg from an SVG) → public/icons/{icon-192,icon-512,maskable-512,apple-touch-icon}.png + public/favicon.svg; commit outputs.
5. astro.config: AstroPWAIntegration({registerType:"autoUpdate", injectRegister:"auto", manifest from en.json site_name/description, theme #4f46e5, workbox globPatterns html/js/css/png/svg/woff2}); check built HTML registers the SW; maybe experimental.directoryAndTrailingSlashHandler.
6. tests/shell.spec.ts with tags in titles: about, share (clipboard permission; open copied URL → same scenario), og-meta (every page; fetch image, check 1200×630 PNG header), offline (wait navigator.serviceWorker.ready + controller, setOffline, reload /en/).
7. Update docs/features/web/shell.md; run check/lint/test/e2e; verify; review; close; PR; merge.
**Last decision:** 14:48 — donations split out to SPEC-20261212-1448-site-donate (user quote in LOG). OG per destination preset dropped as infeasible on static pages (query-string state; per-scenario OG is OUT) — log it.
**Current blocker:** none
**On resume, read:** main.md; this SNAPSHOT.

### Side items (other SPECs)
- lib-docs-release (paused in docs/future/): repo went PUBLIC 2026-12-12 14:51 (user: "Ja fiz o repo publico"); history secret scan clean (only AKIAIOSFODNN7EXAMPLE test fixtures in specctl); Pages enabled (build_type workflow) and docs.yml dispatched: https://aliothbl.github.io/relativityplayground/ → 200; PyPI description links it. Criterion 4 is `evidence: manual @aliothbl` → ASK the user to confirm, then on its own branch: specctl resume, check criterion with evidence, close, PR, merge.

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-12 14:39 — [activation] SPEC activated (branch feat/site-share-pwa, base main)

## 2026-12-12 14:50 — [decision] Donations moved out to SPEC-20261212-1448-site-donate

User (2026-12-12 14:33): "pode fazer sem a doação". Before that, at 14:33: "Acho que não vou fazer por agora a doacao".
Contract change: the donate scope item, the donate criterion, the donate invariant and the platform-choice risk were removed. They now live in the future SPEC SPEC-20261212-1448-site-donate (draft, size S, program relativity-playground). phase1-launch now also depends on site-donate, because its "Donation links resolve" criterion still stands. Remaining here: About, Share, OG meta/images, PWA offline (4 criteria).
⎿ commit fe409c0+dirty · 3 files changed, 3 insertions(+), 68 deletions(-)
