# Journal — SPEC-20261214-1115

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2027-01-01 19:25
**Where I am:** 3B tests written, strings-3B.md generated, publication prepared on this branch only (do NOT merge before the owner signs off). No criterion marked yet. Owner stopped for the day 2027-01-01 19:25.
**Next step:** (1) find out why "3A reduced-motion" failed once in the sharded e2e run (not investigated); (2) write evidence/review-kit.md from the production numbers in tmp/prod-tw.txt, tmp/prod-mk.txt and the fact below; (3) ask the owner to review physics, texts and usability
**Last decision:** —
**Current blocker:** none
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
