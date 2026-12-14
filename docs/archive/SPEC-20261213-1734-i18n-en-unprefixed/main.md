# SPEC-20261213-1734: i18n en unprefixed

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-13 17:34
**Activated:** 2026-12-14 09:47
**Completed:** 2026-12-14 11:09
**Paused at:** 2026-12-14 10:59 — Merge to deploy: criterion 2 (production 301 for /en/ URLs) can only be verified after the code is live; already proven on the branch preview. Resume right after the deploy to verify it and close (same sequence as SPEC i18n-es).
**Resumed at:** 2026-12-14 11:07
**Final commit:** `1f932a8`
**Keywords:** i18n, url, prefix, prefixDefaultLocale, redirect, 301, hreflang, canonical, root-detection
**Features:** web/i18n, web/shell, infra
**Branch:** close/i18n-en-unprefixed
**Program:** relativity-playground
**Workspace:** —
**Origin:** User 2026-12-13 17:32 asked "Mas precisamos do idioma na url?"; offered (1) keep /en/, (2) no locale in URLs, (3) English unprefixed; 17:33: "faz o meio-termo, inglês sem prefixo depois do espanhol"
**Summary:** English moves to unprefixed URLs (relativityplayground.com/space-trip/), Portuguese and Spanish stay at /pt/ and /es/, every old /en/ URL 301-redirects to its new address, and first visits at the root still go to the browser's language.

## Goal

Clean main URLs for the default language without losing what language-prefixed URLs give the other languages (Google per language via hreflang, per-language link previews, no flash of English). Revisits the decision recorded 2026-12-13 13:13 ("mantém o /en/ … deixar isso para o final").

## Scope

**IN:**
- English pages served at unprefixed paths: `/`, `/space-trip/`, `/gravity-clocks/`, `/spacetime-fabric/`, `/about/`; `/pt/…` and `/es/…` unchanged (Astro i18n `prefixDefaultLocale: false` or an equivalent route layout).
- Canonical, `og:url`, hreflang `en` and `x-default` point to the unprefixed English URLs; the language combo and `localizedPath` map `/space-trip/` ↔ `/pt/space-trip/` ↔ `/es/space-trip/`.
- 301 from every old `/en/…` URL to the same path without `/en`, query string kept (Cloudflare `_redirects` splat), so shared links and old PWA installs keep working; English manifest `start_url` becomes `/`.
- Root `/` is now the English home: on a first visit (no remembered choice) a browser whose language is another public locale is sent to that locale's home; a remembered choice always wins (remembered English stays at `/`).
- Internal links, tests, Lighthouse URLs and feature docs updated from `/en/` to unprefixed paths.

**OUT:**
- Removing `/pt/` or `/es/` prefixes
- Language detection on pages other than the root

## Invariants

- ALWAYS every URL that worked before keeps working (301 to its new address, query kept)
- NEVER a cookie for language (P-5)
- ALWAYS one canonical URL per page and language

## Implementation

Decide at activation between `prefixDefaultLocale: false` with an optional locale route segment and a separate unprefixed route tree; `_redirects` gets `/en/* /:splat 301` (check the Workers static-assets redirect syntax and limits). The root detection script moves into the English home page (runs only at `/`, only without a remembered choice).

### Data model

| Entity | Fields / change |
|---|---|
| URL scheme | en: `/<page>/` (was `/en/<page>/`); pt, es unchanged |
| `localizedPath` | maps to/from the unprefixed default locale |

## Risks

- Redirect loops or a page served at both `/x/` and `/en/x/` — mitigation: e2e checks every page answers at one URL and every `/en/` URL answers 301.
- Search engines keep the old `/en/` URLs for a while — mitigation: 301 + canonical; nothing else needed.
- First-visit detection at `/` hides the English home from Portuguese/Spanish visitors — mitigation: the combo is on every page and the choice is remembered.

## Success signals

- Shared English links are short (relativityplayground.com/space-trip/), and Web Analytics shows no 404s from old /en/ links.

## Acceptance criteria

- [x] English pages answer at unprefixed paths with canonical/og:url/hreflang en pointing there, /pt/ and /es/ unchanged, and the combo keeps page and query across all three (2026-12-14 10:37, commit `d104171`, verify: exit 0) | verify: `cd web && npx playwright test i18n --grep en-unprefixed`
- [x] Every old /en/ URL (with a query) answers 301 to the same path without /en on production (2026-12-14 11:07, commit `1f932a8`, verify: exit 0) | verify: `curl -sI 'https://relativityplayground.com/en/space-trip/?v=1&d=mars' | grep -iqE '^location: (https://relativityplayground.com)?/space-trip/\?v=1&d=mars'`
- [x] The root sends a first-time Portuguese or Spanish browser to /pt/ or /es/, keeps English and remembered-English visitors at / (2026-12-14 10:37, commit `d104171`, verify: exit 0) | verify: `cd web && npx playwright test i18n --grep root-detect`
- [x] Full suites, lint and the Lighthouse gate stay green (2026-12-14 10:40, commit `d104171`, verify: exit 0) | verify: `cd web && npm test && npm run lint && npx playwright test && npm run lighthouse`
