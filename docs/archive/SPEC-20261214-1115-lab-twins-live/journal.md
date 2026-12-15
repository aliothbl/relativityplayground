# Journal — SPEC-20261214-1115

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-15 12:26
**Where I am:** DONE — 4/4 criteria [x]. Closing on feat/lab-twins-live.
**Next step:** close → PR → merge after CI. Next node: SPEC-20261214-1115-lab-minkowski (module 5, delivery 3B).
**Last decision:** module 4 hidden until lab-3b-launch, as module 3
**Current blocker:** none
**On resume, read:** digest.md; docs/features/web/scenarios.md (Lab module 4 paragraph)

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | scene.ts + unit tests | done | 2026-12-15 12:25 |
| 2 | island, page, strings, e2e | done | 2026-12-15 12:25 |

### Confirmed facts / Likely inferences / Open questions
<!-- anti-hallucination by structure: separate what is KNOWN (verified in code/tests) from what is a GUESS (inferred) from what is OPEN. Never treat an inference as a fact. -->
- fact: 4 ly at 0.8c → 10 yr vs 6 yr, signals 1 out + 9 back, now 1.8 → 8.2 yr; Vitest, Playwright, lint green; 60 fps at x4 CPU.
- question: none.

### Key user answers

### Failed attempts
- URL param named `v` clashed with the link version key → renamed `sv`.

### Files touched

### Where I stopped

### Sessions (max 5 lines + 1 aggregate)

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-15 07:43 — [activation] SPEC activated (branch feat/lab-twins-live, base main)

## 2026-12-15 07:47 — [decision] Module 4 hidden until lab-3b-launch; frame switch tweens the boost speed

Before: "listed on the trail page". After: direct link only, noindex, not in SHIPPED. Basis: docs/features/web/scenarios.md ("from 3B on, modules join the public trail in their delivery's launch SPEC", owner 2026-12-14 "Hidden until 3B (Recommended)", given for module 3) and the lab-3b-launch invariant (nothing public before sign-off). Reported to the owner in chat 2026-12-15.
Design: units years/light-years; default 4 ly at 0.8c (Earth 10 yr, traveler 6 yr, 1 signal received out + 9 back, "now" 1.8 -> 8.2). Animation is keyed on the traveler's event, so a paused link is the same moment of the trip in the three frames (Earth, ship out, ship back); each frame draws what happened up to its own "now". The frame switch tweens the boost speed, so in-between views are real Lorentz frames.
⎿ commit c3869a1+dirty · 2 files changed, 1 insertion(+), 73 deletions(-)

## 2026-12-15 12:23 — [discovery] Lab param named v collided with the URL version key

Screenshots showed v=0.95 ignored (Earth 15.0 yr instead of 12.6): codec.ts uses `v` for the link version. Renamed the param to `sv`, added a unit round-trip test and exact-params e2e check; gotcha in features/web/scenarios.md.
⎿ commit c3869a1+dirty · 11 files changed, 352 insertions(+), 77 deletions(-)

## 2026-12-15 12:23 — [note] fps measured; point for the 3B review

Temporary fps probe (x4 CPU throttling, 360 px): median 59.9 fps for default, 6 ly at 0.5c, and 6 ly at 0.95c from the returning ship. For the owner's 3B review: at 95% of c in the ship frames the two lines nearly overlap (correct physics, crowded picture).
⎿ commit c3869a1+dirty · 11 files changed, 352 insertions(+), 77 deletions(-)

## 2026-12-15 12:26 — [note] verify: 4/4 criteria passed (commit `c3869a1`)

- PASS: The scene, prediction flow and frame switch match the spec'…
- PASS: Every state of module 4 round-trips through the URL and a s…
- PASS: Why? with three depths, text description, reduce-motion, no…
- PASS: Full suites and lint stay green | verify: `cd web && npm te…

## 2026-12-15 12:26 — [completion] Module 4 Twin paradox live built (hidden until 3B)

scene.ts (signed boost, three frames, birthdays, yearly signals, swinging now, shared-axis projection; 9 unit tests), TwinsLive island, /lab/twins-live/ (en/pt/es, noindex, not on the trail), lab_tw_* strings, PageId lab-twins-live. All 4 criteria verify PASS (full suites green).
⎿ commit c3869a1+dirty · 11 files changed, 352 insertions(+), 77 deletions(-)
