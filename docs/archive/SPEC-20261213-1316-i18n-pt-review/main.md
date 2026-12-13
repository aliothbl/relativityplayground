# SPEC-20261213-1316: i18n pt review

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-13 13:16
**Activated:** 2026-12-13 13:49
**Completed:** 2026-12-13 14:47
**Paused at:** —
**Final commit:** `eefd645`
**Keywords:** i18n, pt-BR, review, glossary, translation, hreflang, public-locale
**Features:** web/i18n
**Branch:** feat/i18n-pt-review
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 4. User 2026-12-13 13:15: "sim, só pt-BR, eu mesmo reviso"; 13:16 chose "Espanhol depois"
**Summary:** The owner reviews every Portuguese string in context on /pt/, Claude applies the fixes and keeps a pt-BR glossary, then pt becomes public (switcher, hreflang, detection, indexable).

## Goal

Ship Portuguese that reads as if written in Portuguese, with consistent physics terms. The product spec requires a human review pass by a native speaker who knows the terms; the owner does it.

## Scope

**IN:**
- A pt-BR glossary in the web/i18n feature doc: the fixed term for each physics and UI concept (dilatação do tempo, contração do comprimento, fator de Lorentz, linha de mundo, tempo próprio, cone de luz…), applied across pt.json.
- A review checklist in `evidence/` listing every page, tab and drawer to read on production /pt/; the owner marks each one and reports wording fixes; Claude applies them and logs each batch.
- The language switcher becomes a combo (a native `<select>`) showing the current language and listing the public locales (+ the current one); choosing one goes to the same page and scenario (path + query) in that language and remembers it in localStorage; usable by keyboard and screen reader (amended 2026-12-13 13:48, user: "Sim, inclui o combo").
- After review: `PUBLIC_LOCALES` = `["en", "pt"]`: pt in the switcher, `hreflang` alternates on every page, root detection sends Portuguese browsers to /pt/, noindex removed.

**OUT:**
- Spanish (SPEC i18n-es)
- Rewriting the English source texts (only if the review finds a real error in them; then a separate note)

## Invariants

- ALWAYS each glossary term is used the same way in every pt string
- NEVER pt public before the owner has signed off every checklist item

## Implementation

Review on the deployed site after SPEC i18n-pt-routing; fixes are pt.json edits only. A Vitest check enforces the glossary's forbidden variants (e.g. "fator gama" where the glossary says "fator de Lorentz"). The flip is one constant plus the tests that assert public-locale behaviour.

### Data model

| Entity | Fields / change |
|---|---|
| `PUBLIC_LOCALES` | `["en"]` → `["en", "pt"]` |

## Risks

- Review fatigue on ~430 strings — mitigation: checklist by page and drawer, done in several sittings; each batch logged.

## Success signals

- Portuguese visitors arrive at /pt/ by detection and stay (Web Analytics: /pt/ page views, visits beyond the first page).

## Acceptance criteria

- [x] The owner reviewed every page, tab and Why? drawer in pt and signed off the checklist | evidence: manual @aliothbl (2026-12-13 14:47, commit `fc81cb9`, evidence: owner 2026-12-13 14:31: "revisão concluída" (no fixes beyond glossary choices 14:07); sign-off line in evidence/pt-review-checklist.md)
- [x] pt.json follows the glossary: no forbidden variant appears (2026-12-13 14:47, commit `c7df3e3`, verify: exit 0) | verify: `cd web && npx vitest run src/i18n`
- [x] pt is public: switcher, hreflang on every page, root detection for pt browsers, no noindex on /pt/ (2026-12-13 14:47, commit `c7df3e3`, verify: exit 0) | verify: `cd web && npx playwright test i18n --grep pt-public`
- [x] The language switcher is a combo: choosing a language keeps page and scenario, remembers the choice without a cookie, and axe reports no violations on it (2026-12-13 14:47, commit `c7df3e3`, verify: exit 0) | verify: `cd web && npx playwright test i18n --grep combo`
