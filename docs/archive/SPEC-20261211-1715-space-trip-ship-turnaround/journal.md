# Journal — SPEC-20261211-1715

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 17:32
**Where I am:** done — both criteria checked (commit 8848088); completion logged
**Next step:** close → PR → merge after CI
**Last decision:** turn the ship at the destination by mirroring it (scale(-1 1)), no rotation animation
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | shipHeading helper + LaunchView mirror + tests | done | 2026-12-11 17:31 |

### Confirmed facts / Likely inferences / Open questions
<!-- anti-hallucination by structure: separate what is KNOWN (verified in code/tests) from what is a GUESS (inferred) from what is OPEN. Never treat an inference as a fact. -->
- fact: round-trip Launch ends with data-heading=-1 and transform scale(-1 1); one way stays 1 (unit + e2e).
- inference: an instant flip at the destination reads as a turnaround at 360 px; no turn animation needed.
- question: none.

### Key user answers
- 17:14 "O ponteiro vai para a frente mas a volta é feita de ré, isso não faz sentido" — origin of this SPEC.

### Failed attempts
- none

### Files touched
web/src/scenarios/space-trip/launch.ts (+test), web/src/components/space-trip/LaunchView.tsx, web/tests/space-trip.spec.ts, docs/features/web/scenarios.md

### Where I stopped

### Sessions (max 5 lines + 1 aggregate)

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-11 17:15 — [activation] SPEC created and activated (@aliothbl, branch fix/space-trip-ship-turnaround, base main)

## 2026-12-11 17:31 — [completion] Ship faces its direction of travel on round trips

shipHeading(progress, roundTrip) → 1 / −1; LaunchView mirrors the ship (scale(heading 1)) and exposes data-heading. Unit tests (both criteria) + e2e (round trip ends facing Earth, one way faces the destination). vitest 330/330, playwright 26/26, lint 0, check 0 errors. Feature doc updated (docs/features/web/scenarios.md).
⎿ commit 8848088+dirty · 2 files changed, 4 insertions(+), 3 deletions(-)
