# SPEC-20261213-1316: i18n pt routing

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-13 13:16
**Activated:** 2026-12-13 13:20
**Completed:** 2026-12-13 13:34
**Paused at:** —
**Final commit:** `33f64e8`
**Keywords:** i18n, pt-BR, locale-routing, language-switcher, hreflang, auto-detect, paraglide, noindex, manifest, og
**Features:** web/i18n, web/shell
**Branch:** feat/i18n-pt-routing
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 4. User 2026-12-13 13:15: "sim, só pt-BR, eu mesmo reviso"; 13:16 chose "Espanhol depois"
**Summary:** Brazilian Portuguese wired into the site: /pt/ pages from a first-draft pt.json, a language switcher that remembers the choice, and browser-language detection at the root; /pt/ stays hidden (noindex, out of hreflang and detection) until the owner reviews it.

## Goal

Make the site build and run in a second language end to end, so the review SPEC only has to fix words. The first draft of every string is written now; the owner reviews it in context on the real /pt/ pages (SPEC i18n-pt-review) before it is announced.

## Scope

**IN:**
- `pt` locale (pt-BR, URL `/pt/`) in `LOCALES`, Astro i18n, the inlang project and Paraglide; `src/i18n/pt.json` with every key of en.json, first draft by Claude following the glossary terms of the product spec (dilatação do tempo, fator de Lorentz…).
- Key-parity guard in the build: every en.json key exists in pt.json with the same `{placeholders}`; a missing or extra key fails `npm run i18n`.
- Language switcher in the header (English / Português): plain links to the same page and query in the other locale; the choice is remembered in `localStorage` (no cookie, P-5).
- Root `/`: a tiny static page whose inline script sends a visitor to the remembered locale, else the first public locale in `navigator.languages`, else `/en/`; `<noscript>` and a visible link fall back to `/en/`. The `/ /en/ 301` redirect goes away.
- A `PUBLIC_LOCALES` list (this SPEC: `["en"]`): only public locales get `hreflang` alternates, appear in the switcher for visitors and take part in detection. Non-public locales are built with `<meta name="robots" content="noindex">` and are reachable by direct URL for review.
- Per-locale PWA manifest name/description/start_url and per-locale OG images (texts from the locale's JSON).
- Numbers and units through `Intl` with the page locale (already the rule); checks that pt shows decimal commas ("0,99c", "8,57 anos") in the results, Why? Math and diagrams.
- Layout at 360 px tolerates the longer Portuguese text: no horizontal scroll on any page in pt.

**OUT:**
- The owner's review pass and making pt public (SPEC i18n-pt-review)
- Spanish (SPEC i18n-es)
- pt-PT (user: "só pt-BR")
- Translating the Python library docs or the README

## Invariants

- NEVER a user-facing string outside the locale JSON files (P-3)
- NEVER a cookie for the language choice (P-5); localStorage only
- ALWAYS a non-public locale is noindex and absent from hreflang and auto-detection
- ALWAYS physics numbers identical across locales (same `src/physics` calls; only formatting differs)

## Implementation

`lib/locales.ts` gains `pt` and `PUBLIC_LOCALES`; `getStaticPaths` already maps `LOCALES`. `Base.astro` renders `hreflang` for public locales, `noindex` for non-public ones, and a `LanguageSwitcher` (links built from the current path; a small script writes `localStorage.locale` on click). `src/pages/index.astro` becomes the detection page. `scripts/check-messages.mjs` grows the parity check. Manifest per locale via the PWA config or a static endpoint per locale.

### Data model

| Entity | Fields / change |
|---|---|
| `Locale` | `"en" \| "pt"`; new `PUBLIC_LOCALES` |
| localStorage | `locale` = last chosen locale |

## Risks

- Unreviewed Portuguese seen by real visitors — mitigation: noindex, not in the switcher or detection until the review SPEC flips `PUBLIC_LOCALES`.
- Root detection script blocked or slow — mitigation: visible link + noscript fallback to /en/; the script is inline and tiny.
- The service worker serves a stale root after the 301 is removed — mitigation: e2e covers the root with a fresh context and after an update.

## Success signals

- The owner can read every page in Portuguese at /pt/ on production and only has wording to fix.

## Acceptance criteria

- [x] Every page builds under /pt/ with a Portuguese `lang`, noindex while pt is not public, and the build fails on a missing key or placeholder mismatch (2026-12-13 13:29, commit `9083b09`, verify: exit 0) | verify: `cd web && npm run i18n && npx playwright test i18n --grep pt-pages`
- [x] The switcher moves between /en/ and /pt/ keeping path and query, remembers the choice without a cookie, and the root sends a remembered or matching-language visitor to that locale (public locales only), else to /en/ (2026-12-13 13:29, commit `9083b09`, verify: exit 0) | verify: `cd web && npx playwright test i18n --grep switcher`
- [x] In pt the Space Trip results, Why? Math and the spacetime diagram show decimal commas, and no page scrolls horizontally at 360 px (2026-12-13 13:29, commit `9083b09`, verify: exit 0) | verify: `cd web && npx playwright test i18n --grep pt-format`
- [x] Full suites, lint and the Lighthouse gate stay green (2026-12-13 13:32, commit `9083b09`, verify: exit 0) | verify: `cd web && npm test && npm run lint && npx playwright test && npm run lighthouse`
