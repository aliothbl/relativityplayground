# Journal — SPEC-20261213-1316

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-14 06:05
**Where I am:** ACTIVE on branch feat/i18n-es-review (pushed, no PR yet). Owner stopped for the day (21:38 "Por hoje deu!"). Criterion 1 [x]. All glossary decisions closed (21:13; drafts confirmed, no text change). Owner = native reviewer (Cuban).
**Next step (on return):**
1. Owner reads the preview https://feat-i18n-es-review-relativityplayground.alioth-latour.workers.dev/es/ screen by screen with evidence/es-review-checklist.md (glossary section done; screens + es-review-sheet.md pending).
2. Apply fixes in es.json (+ GLOSSARY_ES if a term changes), log each batch.
3. "revisión terminada" → criterion 2 (quote). PUBLIC_LOCALES += "es" → es-public test exists → verify criterion 3. Feature docs, close, PR, merge, check production.
4. Then SPEC-20261213-1734-i18n-en-unprefixed (blocked on this one).
**Last decision:** 21:13 glossary drafts confirmed (línea de universo, lámina elástica/Canica/Sonda, Despegar/Míralo/UAI, names, levels).
**Current blocker:** user-side (screen review)
**On resume, read:** main.md; this SNAPSHOT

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

## 2026-12-13 15:23 — [note] Paused: User 2026-12-13 15:10: "pausa e faz o merge, revisão em produção". Ship es non-public; native reviewer (to be named) reviews production /es/; then resume to sign off and make es public.

## 2026-12-13 16:03 — [decision] Owner term choice: auto (car)

Owner 2026-12-13 15:55: "Prefiro usar auto" — the "car" speed stop and any car wording in es.json use "auto" (not "coche"/"carro"). To apply on resume, in the same batch as the native reviewer's fixes (the SPEC is paused; es is non-public, so nobody sees the draft meanwhile). Add "coche" to GLOSSARY_ES forbidden variants then.
⎿ commit 11319e9

## 2026-12-13 16:05 — [unblock] Resumed (resume)

## 2026-12-13 16:05 — [decision] Resumed; term choices applied (auto, horizonte de eventos, viajero)

Resumed 2026-12-13 16:04 on branch feat/i18n-es-review (paused 15:10 for the production review) to apply term choices as they arrive.
Owner 15:55: "Prefiro usar auto". 16:04 (in Spanish): "Sería horizonte de eventos, no horizonte de sucesos. Y puede ser viajero, no hay problema. En español se entiende que viajero, esa forma incluye los dos."
Applied in es.json (8 messages): coche → auto (stop_car, aberration_why_rain_heading); horizonte de sucesos → horizonte de eventos (6). GLOSSARY_ES: event horizon = horizonte de eventos (forbidden: horizonte de sucesos); new entry car = auto (forbidden: coche, carro). "viajero" kept (inclusive in Spanish per the reviewer).
Open: who the native reviewer is (name/initials for the sign-off).
⎿ commit 02fc3f5+dirty · 7 files changed, 11 insertions(+), 838 deletions(-)

## 2026-12-13 16:36 — [note] Native reviewer: the owner (Cuban)

Owner 2026-12-13 16:36, asked who reviews the Spanish: "Yo, soy cubano". The owner (@aliothbl) is the native Spanish reviewer required by criterion 2 and by the product spec. The term choices of 15:55/16:04 were already theirs.
⎿ commit 0f77dc4

## 2026-12-13 21:37 — [decision] Glossary decisions closed: drafts confirmed

⎿ commit 042bb1a+dirty · 1 file changed, 5 insertions(+), 5 deletions(-)

## 2026-12-14 06:05 — [note] verify: 1/1 criteria passed (commit `5f65ec4`)

- PASS: es is public: switcher, hreflang, root detection for es bro…

## 2026-12-14 06:05 — [completion] Owner sign-off; es public

Owner (native reviewer, Cuban) 2026-12-14 05:38: "Ya revise, todo esta bien con el español" — the screen review is done, no wording fixes. Criterion 2 [x] with that quote; every checklist item marked.
PUBLIC_LOCALES += "es" (web/src/lib/locales.ts). Tests that hardcoded the public set updated: locales.test.ts switcherLocales, i18n.spec.ts pt combo + pt-public option lists now include "Español". es-public defined and passing → criterion 3 [x] via specctl verify. es-pages now skips by design (its noindex/no-hreflang checks only apply while es is non-public, same as pt-routing); criterion 1 was verified on 2026-12-13 15:03 before the flip.
Vitest 1106/1106, Playwright 126 passed + 3 skipped, astro check 0 errors, lint clean, build ok. Feature doc web/i18n updated (es public, GLOSSARY_ES, owner term choices).
⎿ commit 5f65ec4+dirty · 7 files changed, 47 insertions(+), 42 deletions(-)
