# Journal — SPEC-20261213-1316

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-13 14:50
**Where I am:** 4/4 criteria [x] (fc81cb9). pt public. Feature docs web/i18n + web/shell updated. Closing.
**Next step:** close, PR, merge after CI, check production (root → /pt/ for pt browsers, hreflang, combo). Program next: SPEC i18n-es (ask who reviews Spanish at activation).
**Last decision:** owner glossary choices (linha de mundo, Curioso; rest kept); combo amend 13:48.
**Current blocker:** none
**On resume, read:** this SPEC's main.md; docs/features/web/i18n.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | contract amend (combo), combo + e2e | done | 2026-12-13 13:55 |
| 2 | glossary guard, checklist, en/pt sheet | done | 2026-12-13 13:58 |
| 3 | owner glossary choices, owner review sign-off | done | 2026-12-13 14:31 |
| 4 | PUBLIC_LOCALES += pt, e2e pt-public | done | 2026-12-13 14:48 |

### Key user answers
- 13:48 "Sim, inclui o combo" · 14:07 "linha de mundo, Curioso, mantém o resto como está" · 14:31 "revisão concluída"

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-13 13:49 — [activation] SPEC activated (branch feat/i18n-pt-review, base main)

## 2026-12-13 13:51 — [decision] Contract amend: language switcher becomes a combo

Before: Scope had no switcher change (the two-link switcher "English · Português" from i18n-pt-routing stays).
After: Scope adds "the language switcher becomes a combo (native <select>) … keeps page and scenario, remembers the choice, keyboard and screen reader"; new criterion 4 (e2e `combo`).
User quotes: 2026-12-13 13:40 asked for "uma espécie de combo onde eu escolho idioma"; 13:42 chose option "a" (merge PR #38, combo in this SPEC); 13:48 approved the amend: "Sim, inclui o combo". Language stays in the URL (explained SEO/hreflang/previews; user agreed with "a").
⎿ commit b477f28+dirty · 2 files changed, 1 insertion(+), 62 deletions(-)

## 2026-12-13 13:58 — [completion] Combo, glossary guard, review checklist and sheet ready

- Language switcher is now a native <select> (sr-only label "Idioma"/"Language", options with lang, current selected, noscript links). Change → same path+query in the other locale, localStorage, no cookie. e2e `combo` (keyboard ArrowUp, axe clean) + existing switcher test moved to selectOption. i18n e2e 5/5.
- Glossary: web/src/i18n/glossary.ts (18 concepts, canonical pt + forbidden variants) enforced by glossary.test.ts (pt.json clean today). Open owner choices listed at the top of the checklist (worldline, Curious, Fabric name, marble/probe, rubber sheet, ISS/EEI, IV/IR, Por quê?).
- evidence/pt-review-checklist.md (visual, by page/tab/drawer) and evidence/pt-review-sheet.md (all 432 keys, en | pt, grouped; *_label = screen reader).
⎿ commit b477f28+dirty · 4 files changed, 70 insertions(+), 97 deletions(-)

## 2026-12-13 14:09 — [decision] Glossary: owner choices

Owner 2026-12-13 14:07: "linha de mundo, Curioso, mantém o resto como está".
- worldline: "linha de universo" → "linha de mundo" (2 strings: diagram_why_proper, diagram_why_straight); glossary flipped (forbidden: linha de universo).
- Curious: "Curioso" kept; added to the glossary (forbidden: para curiosos, intermediário).
- Kept as drafted: Tecido do Espaço-Tempo, Bolinha, Sonda, lençol elástico, ISS, IV, Por quê?.
Checklist glossary section marked.
⎿ commit bdbc35c+dirty · 3 files changed, 12 insertions(+), 11 deletions(-)

## 2026-12-13 14:45 — [note] Owner sign-off: "revisão concluída"

Owner 2026-12-13 14:31: "revisão concluída". No wording fixes were sent beyond the glossary choices (14:07). The per-page boxes in evidence/pt-review-checklist.md were not ticked individually; the sign-off line records that the owner's statement covers the whole checklist. Criterion 1 evidence: this quote.
⎿ commit c7df3e3+dirty · 1 file changed, 1 insertion(+), 1 deletion(-)

## 2026-12-13 14:47 — [note] verify: 3/3 criteria passed (commit `c7df3e3`)

- PASS: pt.json follows the glossary: no forbidden variant appears …
- PASS: pt is public: switcher, hreflang on every page, root detect…
- PASS: The language switcher is a combo: choosing a language keeps…
