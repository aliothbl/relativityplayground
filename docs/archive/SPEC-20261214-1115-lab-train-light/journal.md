# Journal — SPEC-20261214-1115

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-14 15:36
**Where I am:** DONE — 4/4 criteria [x]. Closing on feat/lab-train-light.
**Next step:** close → PR → merge; next node SPEC-20261214-1115-lab-light-clock (add "light-clock" to SHIPPED; its bridge goes to /space-trip/).
**Last decision:** light reading hidden ("?") until the reveal; the question's train is fixed at 80% until explore.
**Current blocker:** none
**On resume, read:** digest.md; docs/features/web/scenarios.md (Lab module 1 paragraph)

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | scene.ts + unit tests | done | 2026-12-14 15:35 |
| 2 | TrainLight island, page, strings, e2e | done | 2026-12-14 16:00 |

### Confirmed facts / Likely inferences / Open questions
- fact: Vitest + Playwright green (6 lab e2e), check/lint 0, Lighthouse pass; screenshot at 360 px checked.
- inference: the scene is small on phones (600 m × 110 m view); can grow in lab-3a-launch review if the owner asks.
- question: none.

### Key user answers
- 2026-12-14 15:21 "Sim, ativa o lab-train-light".

### Failed attempts
- URL test paused via play/pause got t = 0 → uses frame steps; position compared within the 600 ms frame blend.

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-14 15:21 — [activation] SPEC activated (branch feat/lab-train-light, base main)

## 2026-12-14 15:32 — [note] verify: 4/4 criteria passed (commit `b9ce19e`)

- PASS: The scene, prediction flow and frame switch match the spec'…
- PASS: Every state of module 1 round-trips through the URL and a s…
- PASS: Why? with three depths, text description, reduce-motion, no…
- PASS: Full suites and lint stay green | verify: `cd web && npm te…

## 2026-12-14 15:36 — [completion] Module 1 Train and light shipped (noindex)

scene.ts (readings, chart, positions in both frames via positionInFrame; 6 unit tests incl. ball 0.5c and light c in the train frame), TrainLight island, /lab/train-light/ page (en/pt/es, noindex), lab_tl_* strings, PageId lab-train-light, SHIPPED += train-light (trail lists it; lab-engine e2e updated from "empty trail" to the module link). e2e train-light-scene/-url/-a11y pass; all 4 criteria verify PASS; Lighthouse pass. Phone screenshot reviewed: layout fine, scene small at 360 px.
⎿ commit b9ce19e+dirty · 17 files changed, 1076 insertions(+), 15 deletions(-)
