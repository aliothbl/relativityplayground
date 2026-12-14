# SPEC-20261213-1316: i18n es

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-13 13:16
**Activated:** 2026-12-13 14:57
**Completed:** 2026-12-14 08:27
**Paused at:** 2026-12-13 15:23 — User 2026-12-13 15:10: "pausa e faz o merge, revisão em produção". Ship es non-public; native reviewer (to be named) reviews production /es/; then resume to sign off and make es public.
**Resumed at:** 2026-12-13 16:05
**Final commit:** `bd85d26`
**Keywords:** i18n, es, spanish, glossary, translation, review, public-locale
**Features:** web/i18n
**Branch:** feat/i18n-es-review
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 4. User 2026-12-13 13:15: "sim, só pt-BR, eu mesmo reviso"; 13:16 chose "Espanhol depois". Spanish comes after pt-BR; the reviewer is not chosen yet
**Summary:** Spanish at /es/: es.json first draft, a Spanish glossary, a native reviewer's pass, then es becomes public.

## Goal

Complete Phase 4 of the product spec with the second added language, reusing everything the Portuguese SPECs built (routing, switcher, detection, parity guard, review checklist).

## Scope

**IN:**
- `es` locale at /es/ (built non-public first), `es.json` first draft by Claude, Spanish glossary (contracción de la longitud, dilatación del tiempo, factor de Lorentz…).
- Review pass by a native Spanish speaker who knows the physics terms, with the same checklist as pt; fixes applied by Claude.
- After review: `PUBLIC_LOCALES` gains `es`.

**OUT:**
- Regional Spanish variants
- Other languages

## Invariants

- NEVER es public before the reviewer signs off the checklist
- NEVER a user-facing string outside the locale JSON files (P-3)

## Implementation

Same mechanics as i18n-pt-routing and i18n-pt-review: add `es` to `LOCALES`, generate es.json, review on production /es/ (noindex), then flip `PUBLIC_LOCALES`.

### Data model

| Entity | Fields / change |
|---|---|
| `Locale` | adds `"es"` |
| `PUBLIC_LOCALES` | adds `"es"` after review |

## Risks

- No reviewer available — mitigation: ask at activation who reviews; es stays non-public until someone signs off.

## Success signals

- Spanish-language visitors reach /es/ by detection.

## Acceptance criteria

- [x] /es/ builds every page from es.json with the parity guard green (2026-12-13 15:03, commit `3d3389d`, verify: exit 0) | verify: `cd web && npm run i18n && npx playwright test i18n --grep es-pages`
- [x] A native Spanish reviewer signed off the checklist for every page, tab and drawer | evidence: manual @aliothbl (2026-12-14 05:39, commit `5f65ec4`, evidence: manual @aliothbl: owner (native Cuban) 2026-12-14 05:38 "Ya revise, todo esta bien con el español" — checklist in evidence/es-review-checklist.md)
- [x] es is public: switcher, hreflang, root detection for es browsers, no noindex on /es/ (2026-12-14 06:05, commit `5f65ec4`, verify: exit 0) | verify: `cd web && npx playwright test i18n --grep es-public`
