# Journal — SPEC-20261211-1832

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 21:43
**Where I am:** start — nothing done yet
**Next step:** <first concrete step>
**Last decision:** —
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | <phase> | pending | 2026-12-11 21:10 |

### Confirmed facts / Likely inferences / Open questions
<!-- anti-hallucination by structure: separate what is KNOWN (verified in code/tests) from what is a GUESS (inferred) from what is OPEN. Never treat an inference as a fact. -->
- fact:
- inference:
- question:

### Key user answers

### Failed attempts

### Files touched

### Where I stopped

### Sessions (max 5 lines + 1 aggregate)

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-11 21:10 — [activation] SPEC activated (branch feat/fabric-analogy-view, base main)

## 2026-12-11 21:11 — [decision] Techspec and 3 tasks; open questions settled

Open questions from the source spec: placement (own page) and launch timing (wait for this view) were answered by the user on 2026-12-11 19:46 in SPEC fabric-real-shape ("1 escenario propio · 2 esperar · 3 ok"). Spinning objects (Kerr) are not needed by this SPEC's scope — left open for a future SPEC. Execution mode autonomous (memory sdd-loop-autonomy); size M, techspec + tasks.
Design: analogy.ts (Σ w/√(r²+ε²), ε 0.25, fixed k, relative weights 1/2/3), FabricState + view + analogy objects (URL v=1 additive: view, a), SVG top-down map + lazy 3D sheet with draggable spheres, persistent "analogy" badge (invariant), probe/compress/exaggeration/legend hidden in analogy. Tasks: 1.0 core, 2.0 UI + e2e, 3.0 launch (home link, drop noindex, Why section, features doc).
⎿ commit 092fc30+dirty · 2 files changed, 2 insertions(+), 69 deletions(-)

## 2026-12-11 21:18 — [note] task 01 review cycle 1: APPROVED WITH OBSERVATIONS

⎿ commit 84ee3da+dirty · 3 files changed, 363 insertions(+), 85 deletions(-)

## 2026-12-11 21:43 — [decision] Task 1.0 review fixes + task 2.0 implemented

Commit e2d7050. Task 1.0 review (APPROVED WITH OBSERVATIONS): M1 depthAt clamped to ≤ 1 (frame is sampled; test at 63/100 segments), L1 round2 no -0, L2 moveObject keeps the old coordinate on NaN, L3 SVG map stretches shading (1/max(0.35, deepest)), L4 tests: true rotation, overlap vs both objects, 2-decimal decode, pre-analogy link. Task 2.0: ViewToggle, AnalogyControls, AnalogyMap (SVG top-down, crispEdges cells), FabricScene mode "analogy" (AnalogySheet with the same buffer discipline, Balls dragged on the plane under the ball with OrbitControls disabled while dragging, data-handles for tests, own DOM number labels — drei Html left the first label empty), badge outside the renderers. Prettier must run with --print-width 120 (repo has no prettier config; default 80 reflows files). e2e: fabric-analogy 7/7 + fabric-3d + fabric green (28).
⎿ commit e2d7050+dirty · 1 file changed, 5 insertions(+), 1 deletion(-)
