# Journal — SPEC-20261214-1115

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2027-01-02 09:58
**Where I am:** 3B tests pass, the 3A reduced-motion failure is explained and fixed (test race), review kit written. Publication prepared on this branch only (do NOT merge before the owner signs off). No criterion marked yet.
**Next step:** owner reviews evidence/review-kit.md (physics, texts, usability; the 4 points are decided); then fixes in a batch, mark criteria 1-4, pause → merge → verify on production → resume on a close/ branch
**Last decision:** —
**Current blocker:** owner review
**On resume, read:** this SPEC's main.md; docs/archive/SPEC-20261214-1115-lab-3a-launch/ (evidence/review-kit.md format; LOG 17:41 = pause → merge → verify on production → resume on a close/ branch)

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | <phase> | pending | 2026-12-15 19:51 |

### Confirmed facts / Likely inferences / Open questions
<!-- anti-hallucination by structure: separate what is KNOWN (verified in code/tests) from what is a GUESS (inferred) from what is OPEN. Never treat an inference as a fact. -->
- fact: modules 3, 4 and 5 are on production by direct link (noindex, off the trail). 3A gates to copy: tests/fps.spec.ts (end), tests/lab.spec.ts "lab delivery 3A".
- fact: fps e2e fails at 30 fps when the machine is busy, also on main; run it with the machine quiet.
- fact: for the review: at 95% of c in the ship frames, module 4's two lines nearly overlap; pt/es texts of modules 3-5 are Claude drafts.
- fact: production numbers, module 3 (front strike earlier by): 50% 400 m 0.667 µs; 80% 400 m 1.07; 80% 200 m 0.534; 50% 100 m 0.167; 10% 400 m 0.133. Modules 4 and 5 read too and match hand calculations (tmp/ is gitignored: if gone, rerun the reading).
- inference:
- question:

### Key user answers
- 2027-01-02 "ok nos textos, pode aplicar os ajustes" = the three wording suggestions (points 2-4 of the kit); not the sign-off of criterion 3. Point 1: "aceito o módulo 4 assim" (95% of c stays).

### Failed attempts

### Files touched

### Where I stopped

### Sessions (max 5 lines + 1 aggregate)

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-15 19:51 — [activation] SPEC activated (branch feat/lab-3b-launch, base main)

## 2026-12-15 19:52 — [note] Stopped for the day: activated, context read, kit not started

⎿ commit 875d81a+dirty · 2 files changed, 1 insertion(+), 65 deletions(-)

## 2027-01-01 19:25 — [note] Stopped for the day: 3B tests, strings sheet and branch-only publication ready; review kit not written

3B-fps: simultaneity, twins-live, minkowski median 59.9 fps (×4 CPU, heaviest picture). "3B reduced-motion", "3B-public", "3B-url-hydration" pass. vitest 1449 passed, pytest test_kinematics 51 passed, astro check 0 errors, eslint clean. e2e without fps (two shards at once): 144 passed, 3 skipped, 1 failed = "3A reduced-motion", which was not touched; cause unknown, not rerun.
Publication on this branch: modules 3-5 in SHIPPED, noindex removed, "Hidden until 3B" assertions replaced by 3B-public.
⎿ commit 2d2a87b+dirty · 7 files changed, 133 insertions(+), 38 deletions(-)

## 2027-01-02 08:17 — [discovery] 3A reduced-motion: the test clicked before the shared link settled; review kit written

"3A reduced-motion" failed once on 2027-01-01 because of the test, not the site. A shared link renders the question first, then applies its state, and that moves Play about 100 px down. On a busy machine the test clicked in between and hit empty space. It also happens with normal motion. Reproduced with CPU throttling: module 1 missed 15/17 at x4, 8/8 at x10, 4/4 at x20.
Fix: the six lab islands expose data-loaded (the scenarios' pattern) and open() in lab.spec.ts waits for it. After it: 0 misses in 40 page opens at x4, x10 and x20.
Checks: eslint clean, vitest passed, astro check 0 errors, pytest test_kinematics 51 passed, e2e without fps 145 passed and 3 skipped, fps alone 12 passed (3A and 3B modules median 59.9).
evidence/review-kit.md written from production readings: physics table, checklist per screen, 4 points for the owner to decide. The 12 production links answer 200.
⎿ commit 18248df+dirty · 8 files changed, 94 insertions(+), 21 deletions(-)

## 2027-01-02 09:56 — [decision] Review wording fixes applied (kit points 2-4)

Owner: "ok nos textos, pode aplicar os ajustes". Module 5 says "happens" instead of "sees" for the order on clocks (5 strings, en/pt/es); pt lightning note uses "de trás / da frente"; es module 4 uses "media vuelta" for the noun (4 strings).
vitest 1449 passed, eslint clean, astro check 0 errors, e2e lab + i18n 32 passed and 2 skipped. Still open: point 1 of the kit (module 4 at 95% of c) and the owner review (criteria 3 and 4).
⎿ commit 234ac18+dirty · 6 files changed, 36 insertions(+), 35 deletions(-)

## 2027-01-02 09:58 — [decision] Module 4 at 95% of c accepted as is (kit point 1)

Owner: "aceito o módulo 4 assim". The lines nearly overlap at 95% of c in the ship frames; the physics is right, no change. All 4 points of the kit are decided. Still open: the owner review on the phone (criteria 3 and 4).
⎿ commit 234ac18+dirty · 6 files changed, 45 insertions(+), 38 deletions(-)
