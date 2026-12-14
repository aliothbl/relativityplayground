# Journal — SPEC-20261214-1115

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-14 20:44
**Where I am:** DONE — 4/4 criteria [x]. Closing on feat/lab-simultaneity.
**Next step:** close → PR → merge; owner stops for the day after this. Next node: SPEC-20261214-1115-lab-twins-live (module 4, delivery 3B).
**Last decision:** module 3 hidden until lab-3b-launch (noindex, not on the trail) — owner "Hidden until 3B (Recommended)".
**Current blocker:** none
**On resume, read:** digest.md; docs/features/web/scenarios.md (Lab module 3 paragraph)

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | scene.ts + unit tests | done | 2026-12-14 20:10 |
| 2 | island, page, strings, e2e | done | 2026-12-14 21:00 |

### Confirmed facts / Likely inferences / Open questions
- fact: 400 m at 0.5c → front strike 0.667 µs earlier in the train frame; platform sees both together; train person front first in both frames.
- fact: Vitest + Playwright green, lint/tsc 0; phone screenshots reviewed (scene small at 360 px, like modules 1–2).
- question: none.

### Key user answers
- 2026-12-14 19:36 "Deixa como está, ativa o lab-simultaneity".
- 2026-12-14 20:45 "Hidden until 3B (Recommended)".
- 2026-12-14 20:42 "Depois disto paramos".

### Failed attempts
- pages.ts edit missed (file was reformatted by Prettier in lab-light-clock) → build error; fixed against the new format.

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-14 19:37 — [activation] SPEC activated (branch feat/lab-simultaneity, base main)

## 2026-12-14 20:41 — [decision] Module 3 stays hidden until lab-3b-launch (contract change)

Conflict found: the trail /lab/ is public since lab-3a-launch, so "listed on the trail page" would publish module 3 before the 3B sign-off (3B launch invariant). Asked the owner; answer 2026-12-14 20:45: "Hidden until 3B (Recommended)". Scope line changed in main.md: page reachable by direct link, noindex, not in SHIPPED (trail); lab-3b-launch (already scoped "Modules of 3B linked from the trail page and the home page") adds it to SHIPPED and lifts noindex.
⎿ commit 6b1f393+dirty · 8 files changed, 151 insertions(+), 75 deletions(-)

## 2026-12-14 20:44 — [note] verify: 4/4 criteria passed (commit `6b1f393`)

- PASS: The scene, prediction flow and frame switch match the spec'…
- PASS: Every state of module 3 round-trips through the URL and a s…
- PASS: Why? with three depths, text description, reduce-motion, no…
- PASS: Full suites and lint stay green | verify: `cd web && npm te…

## 2026-12-14 20:44 — [completion] Module 3 Simultaneity built (hidden until 3B)

scene.ts (uniform worldlines → Lorentz per frame, events/eventTimes, shared timeline, camera shift, posts; 6 unit tests), Simultaneity island, Bolt primitive, /lab/simultaneity/ (en/pt/es, noindex, not on the trail), lab_sim_* + lab_microseconds strings, PageId lab-simultaneity. e2e simultaneity-scene/-url/-a11y pass; all 4 criteria verify PASS (full suites green). Owner stops after this SPEC.
⎿ commit 6b1f393+dirty · 18 files changed, 1289 insertions(+), 13 deletions(-)
