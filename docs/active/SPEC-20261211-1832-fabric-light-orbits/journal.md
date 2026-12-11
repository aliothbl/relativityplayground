# Journal — SPEC-20261211-1832

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 22:57
**Where I am:** start — nothing done yet
**Next step:** <first concrete step>
**Last decision:** —
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | <phase> | pending | 2026-12-11 22:32 |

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

## 2026-12-11 22:32 — [activation] SPEC activated (branch feat/fabric-light-orbits, base main)

## 2026-12-11 22:32 — [decision] Techspec and 2 tasks; weak-field light from one angle, Newtonian marble

Open questions from the source spec were answered for the program on 2026-12-11 19:46 (own page; launch waited for the Analogy view, now shipped); spinning objects not needed here. Mode autonomous (memory sdd-loop-autonomy), size M.
Decisions (main.md delegates "weak-field vs geodesics" to the techspec): the angle shown is lightBending(b) from web/src/physics (invariant); the drawn ray is a hyperbola with the same deflection times a printed 10^k display factor (path and number from one δ). Exact strong-field facts kept: capture below b_crit = 3√3/2 r_s for black holes, caveat when 2r_s/b > 0.1 rad, rays below a star's radius hit it. Marble: Newtonian conic labelled as weak-field, outcomes orbit/escape/hits/captured (h < 2 r_s c). Drawn in a top-down SVG "Light and orbits" panel in the Real view (all renderers, 3D chunk untouched); animation via stroke-dashoffset, reduced motion = final path. Tasks: 1.0 core + state, 2.0 panel + e2e + docs.
⎿ commit d5c6fe0+dirty · 2 files changed, 1 insertion(+), 65 deletions(-)

## 2026-12-11 22:57 — [note] task 01 review cycle 1: CHANGES REQUESTED

Findings C1 (drawn turn ≠ printed angle), H1 (marble capture rule), H2/M3 (weak tests), M1 (endpoint rounding), M2 (GR closest approach), L1–L3. Fixed in the next commit; see the decision entry.
⎿ commit 8d9bbc7+dirty · 7 files changed, 287 insertions(+), 115 deletions(-)

## 2026-12-11 22:57 — [decision] Launch geometry revised: slider sets closest approach r0, line-arc-line ray, exact Schwarzschild marble capture

Supersedes parts of the 22:32 decision (techspec § Decisions updated):
- Light: the slider sets the closest approach r0, exact at both ends. b = r0/√(1 − r_s/r0) is derived, and the angle is lightBending(b). For a star squeezed below 1.5 r_s, the slider stops at 1.5 r_s.
- Drawn ray: line → arc of radius r0 → line. The outgoing line is turned by exactly deflection × 10^k, where k puts the bend in 6°–60°. A hyperbola drawn inside a finite view showed a smaller turn than the printed angle (review C1). MAX_DRAWN was removed.
- Black hole light: captured when r0 ≤ 1.5 r_s (equivalent to b ≤ b_crit).
- Marble capture: exact `fallsIn`, the Schwarzschild effective potential with L = γvd and E² = (1 − r_s/d)γ². The old rule h < 2 r_s c only holds for parabolic orbits (review H1). Black-hole marbles start ≥ 3 r_s.
- Low items: sweep ends exactly on the surface or the escape circle; the URL rounds ld to 4 decimals and lf to 2.
Verified: vitest 681 pass, tsc, eslint, and the fabric-launch e2e (6/6) unchanged.
⎿ commit 8d9bbc7+dirty · 8 files changed, 293 insertions(+), 116 deletions(-)
