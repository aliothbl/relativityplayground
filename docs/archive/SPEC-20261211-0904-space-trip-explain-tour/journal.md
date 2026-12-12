# Journal — SPEC-20261211-0904

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 19:24
**Where I am:** implementation done: Why? drawer (Simple/Curious/Math with lazy KaTeX), 5-step tour, fun facts; all suites green
**Next step:** specctl verify → close → PR → merge after CI
**Last decision:** KaTeX CSS via `?url` + runtime link (Astro hoisted the dynamic CSS import into the head)
**Current blocker:** none
**On resume, read:** this SPEC's main.md, docs/features/web/scenarios.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | explain.ts / tour.ts / katex.ts + unit tests | done | 2026-12-11 19:20 |
| 2 | ExplainDrawer, MathSteps, LightClock, Tour, FunFacts wired into SpaceTrip | done | 2026-12-11 19:20 |
| 3 | e2e explain.spec.ts + tour.spec.ts, a11y, 360 px layout | done | 2026-12-11 19:25 |
| 4 | features doc, verify, close | in progress | 2026-12-11 19:26 |

### Confirmed facts / Likely inferences / Open questions
- fact: web 419 unit + 38 e2e pass; typecheck and lint clean; no KaTeX in dist/en/index.html nor dist/en/space-trip/index.html.
- fact: fun-fact sources checked live: Wikipedia "Time dilation" (ISS ~5 ms per 6 months) and "Time dilation of moving particles".
- inference: the contract verify for criterion 3 greps the home page only; the stronger check (space-trip page + no KaTeX request before opening) lives in the `lazy` e2e test.
- question: texts not reviewed by a physics teacher (OUT of scope, product-spec open question).

### Key user answers
- "Isso, segue com o tour" (2026-12-11 19:16) — proceed with this SPEC autonomously.

### Failed attempts
- dynamic `import("katex/dist/katex.min.css")` — Astro hoisted it into the page head.

### Files touched
web/src/scenarios/space-trip/{explain,tour,katex}.ts (+tests), web/src/components/space-trip/{ExplainDrawer,MathSteps,LightClock,Tour,FunFacts,SpaceTrip,ResultsCard}.tsx, web/src/i18n/en.json, web/tests/{explain,tour}.spec.ts, web/package.json (katex 0.16), docs/features/web/scenarios.md

### Where I stopped
Before verify/close.

### Sessions (max 5 lines + 1 aggregate)
- 2026-12-11 19:14–19:26 — implemented and tested.

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-11 19:10 — [activation] SPEC activated (branch feat/space-trip-explain-tour, base main)

## 2026-12-11 19:23 — [decision] KaTeX CSS loaded at runtime via ?url

First version imported katex.min.css dynamically; Astro hoisted it into the Space Trip page <head> (dist/en/space-trip/index.html linked katex.css on every visit). Now loadKatex() imports the JS dynamically and attaches the CSS URL (`katex.min.css?url`, fonts rewritten by Vite) as a <link> at runtime. The contract's verify greps dist/en/index.html (home) only; the `lazy` e2e test also checks the Space Trip HTML and that no KaTeX request happens before the drawer opens.
⎿ commit 54b3bb2+dirty · 8 files changed, 97 insertions(+), 70 deletions(-)

## 2026-12-11 19:23 — [decision] Math tab and tour design

Math tab: TeX built in explain.ts from the same formatters as the results card (formatGamma shared with ResultsCard); each equation is an aligned block (one step per line) to fit 360 px; rows are focusable groups for axe scrollable-region-focusable; e2e compares the KaTeX MathML annotation to the card text. Tour: Mars at Parker speed (difference < 1 s), Proxima 50%, 99%, round trip 99% (21 vs 28), your turn (scenario kept). Finish/close/dismiss write localStorage tourDone="true"; a "Start here" button reopens it.
⎿ commit 54b3bb2+dirty · 8 files changed, 97 insertions(+), 70 deletions(-)

## 2026-12-11 19:24 — [note] verify: 4/4 criteria passed (commit `54b3bb2`)

- PASS: The Math tab's substituted values equal the results card va…
- PASS: The tour runs all 5 steps and ends in "try your own"; dismi…
- PASS: KaTeX is not in the initial page bundle | verify: `cd web &…
- PASS: Drawer is keyboard-operable (focus trap, Esc closes) | veri…

## 2026-12-11 19:24 — [completion] All 4 criteria verified

Why? drawer (Simple/Curious/Math, lazy KaTeX), 5-step tour with localStorage dismissal, fun facts with sources. web 419 unit + 38 e2e (incl. axe light/dark on the open drawer) green; typecheck and lint clean. Feature web/scenarios updated.
⎿ commit 54b3bb2+dirty · 8 files changed, 97 insertions(+), 70 deletions(-)
