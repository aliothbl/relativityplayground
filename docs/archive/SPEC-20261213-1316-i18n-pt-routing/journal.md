# Journal — SPEC-20261213-1316

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-13 13:34
**Where I am:** 4/4 criteria [x] at da4ce11. Feature docs web/i18n + web/shell updated. Closing.
**Next step:** close, PR, merge after CI, check production /pt/ (noindex) and root detection. Next SPEC: i18n-pt-review (owner reviews /pt/ on production).
**Last decision:** switcher in its own row above the header (360 px overflow in pt).
**Current blocker:** none
**On resume, read:** this SPEC's main.md; docs/features/web/i18n.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | locales model, parity guard, pt.json draft (subagent) | done | 2026-12-13 13:24 |
| 2 | Base (lang, noindex, hreflang, manifest), switcher, root detection | done | 2026-12-13 13:26 |
| 3 | e2e i18n.spec.ts, full suites, Lighthouse | done | 2026-12-13 13:32 |

### Confirmed facts / Likely inferences / Open questions
- fact: pt pages noindex, no hreflang anywhere while PUBLIC_LOCALES = ["en"]; English visitors see no switcher.
- fact: Intl "pt" gives Brazilian formatting (8,57 anos; 1,21 ano).
- question: pt wording — owner review in i18n-pt-review (notes in features/web/i18n.md).

### Key user answers
- 13:15 "sim, só pt-BR, eu mesmo reviso"; 13:16 "Espanhol depois"; 13:20 merged the plan PR #37.

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-13 13:20 — [activation] SPEC activated (branch feat/i18n-pt-routing, base main)

## 2026-12-13 13:32 — [note] verify: 4/4 criteria passed (commit `9083b09`)

- PASS: Every page builds under /pt/ with a Portuguese `lang`, noin…
- PASS: The switcher moves between /en/ and /pt/ keeping path and q…
- PASS: In pt the Space Trip results, Why? Math and the spacetime d…
- PASS: Full suites, lint and the Lighthouse gate stay green | veri…

## 2026-12-13 13:33 — [completion] pt-BR built non-public; switcher, root detection, parity guard

Commit da4ce11. pt.json first draft by a translation subagent (428 messages; key and placeholder parity validated), 4 strings fixed by hand after checking how the code fills placeholders (twin_summary, contraction_ruler, clock_label, redirect_notice). Header overflow found by screenshot (493 px at 360) → switcher moved to its own row. Root detection tested with pt simulated public by rewriting the served root HTML. Vitest 1071, Playwright 124 + 1 skipped, lint clean, Lighthouse gate PASS; all 4 criteria verified. Feature docs web/i18n (current state, 2 decisions, gotcha, review notes for pt) and web/shell updated.
⎿ commit da4ce11+dirty · 4 files changed, 22 insertions(+), 81 deletions(-)
