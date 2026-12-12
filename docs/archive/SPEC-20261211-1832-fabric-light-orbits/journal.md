# Journal — SPEC-20261211-1832

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-12 13:06
**Where I am:** task 1.0 review fixes committed (73717ef); task 2.0 panel + e2e + feature doc committed (3d90e69). Branch NOT pushed. Neither task ticked yet.
**Next step:** task 1.0 cycle 2 = APPROVED WITH OBSERVATIONS (01_task_review.md): fix M1 (faster-than-light marble around squeezed stars) + quick Lows, tick 1.0, review 2.0, then close, push, PR, merge after CI.
**Last decision:** 22:57 — the slider sets the closest approach r0; line–arc–line ray turned by exactly δ·10^k; exact Schwarzschild `fallsIn` for marbles.
**Current blocker:** none (the user stopped for the night at 23:00)
**On resume, read:** main.md, techspec.md § Decisions, 01_task_review.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | Task 1.0 core (launch.ts, state, tests) | review cycle 2 | 2026-12-11 23:00 |
| 2 | Task 2.0 panel, Why, e2e, feature doc | done, not reviewed | 2026-12-11 23:00 |
| 3 | Close, PR, merge | pending | 2026-12-11 23:00 |

### Confirmed facts / Likely inferences / Open questions
- fact: vitest 681 pass, Playwright 74/74, tsc/eslint/prettier clean at 3d90e69.
- fact: Sun graze → "Bends by 1.75 arcseconds"; screenshots in tmp/.
- question: none.

### Key user answers
- "Pode ser" — continue with fabric-light-orbits (autonomous cycle).

### Failed attempts
- Hyperbola drawing clipped to the view showed less turn than printed (review C1) → line–arc–line.

### Files touched
- web/src/scenarios/fabric/{launch,state,labels}.ts, fabric.test.ts; web/src/components/fabric/{LaunchPanel,SpacetimeFabric,FabricWhy}.tsx; en.json; tests/fabric-launch.spec.ts; docs/features/web/scenarios.md

### Where I stopped
Waiting for the task 1.0 cycle 2 verdict; the user went to sleep.

### Sessions (max 5 lines + 1 aggregate)
- 2026-12-11 22:32–23:00: activated, tasks 1.0+2.0 implemented, review cycle 1 fixes.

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

## 2026-12-11 23:01 — [note] task 01 review cycle 2: APPROVED WITH OBSERVATIONS

No Critical/High findings. Observations to consider on resume:
- M1: a custom star with R < 1.62 r_s lets a marble launch faster than light at f = 1.8. Fix: cap the marble's minimum distance or speed.
- M2: the neutron-star marble "hits" uses the Newtonian periapsis (caveat shown). Making it exact needs a decision.
- Low: at r0 = 1.5 r_s a squeezed star passes while a black hole captures; sweep end points can be up to 1° late; fallsIn has no guard for β ≥ 1; light "hits" can't be reached from the slider; tests hard-code G and c.
⎿ commit 013071e+dirty · 1 file changed, 77 insertions(+), 99 deletions(-)

## 2026-12-12 12:21 — [decision] Task 1.0 cycle 2 observations: marbles start ≥ 3 r_s, exact surface-hit rule for stars

Review cycle 2 = APPROVED WITH OBSERVATIONS. Fixes:
- M1: the marble's minimum distance is max(R, 3 r_s) for every body, so launch speed ≤ 0.735 c. A test covers R = 9/8 … 4 r_s.
- M2: `fallsIn` is generalised to `reaches(d, v, mass, inner)`, which throws for v ≥ c (L3). Stars hit when the Newtonian periapsis is below R or `reaches` reaches R. When only the exact rule hits, the path is drawn as a fall onto the surface. A grid check (R = 1.13–5 r_s, d = min…3·min, f = 0.3–1.8) found 0 cases of Newton-only hits away from the surface. The neutron star at 1.2 R with f = 1 now hits. The techspec § Decisions marble bullet is updated.
- L1: the squeezed-star light slider stops at 1.5 r_s·(1+1e-6), which is a pass.
- L2: the crossing angle on the stop circle is found by bisection and tested against the closed form to 1e-9.
- L4: "hits" for light is documented as API-only.
- L5: the tests import G and c from physics.
Verified: tsc/svelte-check 0 errors, lint clean, vitest 684 pass, Playwright 74/74. Task 1.0 is ticked.
⎿ commit 8796b8c+dirty · 4 files changed, 102 insertions(+), 30 deletions(-)

## 2026-12-12 12:57 — [note] Task 2.0 review cycle 1: CHANGES REQUESTED, fixed

Fixes:
- H1: periapsis = d when f ≥ 1, because the launch point is an apsis. Surface launches no longer flip into "hits" through rounding. A unit test covers every star preset at the slider end, f 0.3–1.8. From the surface with f < 1 the marble hits at once, so the path is just the start point. That is physically right, and the path stays invisible on purpose.
- H2: MarblePath.exact marks falls decided by relativity. The panel shows the new message fabric_launch_hits_exact, and drops the Newton note and the caveat for those falls. Black-hole captures have caveat false. The speed label is now "Newton's circular" speed.
- M1: the feature doc is updated.
- M2: a new e2e covers the neutron-star exact hit, the black-hole capture and the Sun surface orbit at f = 1.2.
- L1: the Why? text now says "far from compact objects … enlarged".
- L2: the unused message is removed.
- L3: drawing is set in the click handler, so there is no stale data-complete.
- L4: an always-mounted sr-only live region announces once per Launch.
- L5: kept as intended, since slider edits are shareable state like the rest of the page.
Verified: check 0 errors, lint clean, vitest 685, Playwright 75/75.
⎿ commit 2bbfdd9+dirty · 6 files changed, 97 insertions(+), 26 deletions(-)

## 2026-12-12 13:05 — [completion] Task 2.0 review cycle 2: APPROVED; Lows fixed; both tasks done

Cycle 2 = APPROVED. The two optional Lows are fixed:
- Launch messages now use straight apostrophes, like the rest of en.json.
- The live region is cleared before each announcement, so repeating a Launch with the same outcome is announced again.
Verified: check 0 errors, lint clean, vitest 685, Playwright 75/75. Tasks 1.0 and 2.0 are ticked.
⎿ commit d2b3548+dirty · 5 files changed, 67 insertions(+), 112 deletions(-)

## 2026-12-12 13:06 — [note] verify: 2/2 criteria passed (commit `ae8d2bb`)

- PASS: A light ray past the Sun at b = 1 R☉ shows ≈ 1.75″ | verify…
- PASS: A marble can orbit and the reduced-motion path shows the fi…
