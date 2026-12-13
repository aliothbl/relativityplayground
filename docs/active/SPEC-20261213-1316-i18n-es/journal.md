# Journal — SPEC-20261213-1316

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-13 15:09
**Where I am:** start — nothing done yet
**Next step:** <first concrete step>
**Last decision:** —
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | <phase> | pending | 2026-12-13 14:57 |

### Confirmed facts / Likely inferences / Open questions
<!-- anti-hallucination by structure: separate what is KNOWN (verified in code/tests) from what is a GUESS (inferred) from what is OPEN. Never treat an inference as a fact. -->
- fact:
- inference:
- question:

### Key user answers

### Failed attempts

### Files touched

### Where I stopped

### Sessions (max 5 lines + 1 aggregate)

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-13 14:57 — [activation] SPEC activated (branch feat/i18n-es, base main)

## 2026-12-13 15:03 — [note] verify: 2/2 criteria passed (commit `3d3389d`)

- PASS: /es/ builds every page from es.json with the parity guard g…
- PASS: es is public: switcher, hreflang, root detection for es bro…

## 2026-12-13 15:03 — [completion] es built non-public; glossary, tests, review kit

es.json first draft by a translation subagent (432 keys, parity ok; terms per the SPEC glossary). es added to LOCALES/Astro/inlang; LANG_TAG es, OG_LOCALE es_ES; GLOSSARY_ES (15 concepts) enforced by glossary.test.ts. e2e es-pages (lang, noindex, no hreflang, not in combo on public pages, manifest, OG, 360 px, decimal comma) and es-public (skipped until public). Vitest 1105, Playwright 126 + 3 skipped, check + lint clean. Criterion 1 verified. evidence/es-review-checklist.md (Spanish) + es-review-sheet.md (432 rows). Draft notes from the translator: fabric_*_label use "alrededor de: {object}"; viajero masculine default; "coche" (Spain) for car; "horizonte de sucesos" (Spain) vs "de eventos" (LatAm); Despegar, Míralo, UAI to confirm.
Blocked on: a native Spanish reviewer (owner to name one).
⎿ commit 3d3389d+dirty · 9 files changed, 116 insertions(+), 83 deletions(-)

## 2026-12-13 15:09 — [attempt] Criterion 3 false [x]: es-public passed as a skipped test

`specctl verify` marked criterion 3 ("es is public") [x]: its command `playwright test i18n --grep es-public` exited 0 because the test called test.skip() while es is not public, and a skipped test counts as a pass. Correction: criterion 3 back to [ ]; the test is now defined only when es is in PUBLIC_LOCALES (`if (esPublic) test(...)`), so until the flip the grep finds no test and Playwright exits 1 (checked: exit=1). Lesson for any "after the flip" criterion: never gate it with test.skip.
⎿ commit 3d3389d+dirty · 9 files changed, 117 insertions(+), 83 deletions(-)
