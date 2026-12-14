# Journal — SPEC-20261214-1115

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-14 13:10
**Where I am:** DONE — 2/2 criteria [x]. Closing on feat/web-kinematics-mirror.
**Next step:** close → PR → merge; next node SPEC-20261214-1115-lab-engine.
**Last decision:** own betaAndGap copy in kinematics.ts instead of exporting special's private helper.
**Current blocker:** none
**On resume, read:** digest.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | kinematics.ts + runners + reference tests | done | 2026-12-14 12:10 |

### Confirmed facts / Likely inferences / Open questions
- fact: all 1053 vectors pass at 1e-9; Vitest 1401; check/lint clean.
- question: none.

### Key user answers
- 2026-12-14 12:00 "Sim, ativa o web-kinematics-mirror".

### Failed attempts
- none.

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-14 12:02 — [activation] SPEC activated (branch feat/web-kinematics-mirror, base main)

## 2026-12-14 13:09 — [note] verify: 2/2 criteria passed (commit `1029119`)

- PASS: Every kinematics vector and reference case passes in TypeSc…
- PASS: Suites, typecheck and lint stay green | verify: `cd web && …

## 2026-12-14 13:12 — [completion] kinematics.ts mirror; 1053 vectors run

web/src/physics/kinematics.ts mirrors kinematics.py op-for-op (addVelocities, newtonShortfall, lightClock, lorentzEvent, simultaneityOffset, spacetimeInterval, intervalClass, orderCanFlip, beaming); exported from index.ts. vectors.test.ts: 6 runners added, PENDING_MIRROR removed — all 1053 vectors pass at the file's 1e-9 tolerance on the first run. kinematics.test.ts: the lab spec's reference cases + invalid inputs. Vitest 1401, astro check 0 errors, lint 0. Both criteria verify PASS. Feature web/physics updated.
⎿ commit 1029119+dirty · 5 files changed, 58 insertions(+), 91 deletions(-)
