# Review: Task 01 - Launch core

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 01_task.md
**Review cycle:** 2/3
**Status:** APPROVED WITH OBSERVATIONS

## Summary

Commit 73717ef, on top of 8d9bbc7, reworks `web/src/scenarios/fabric/launch.ts` to follow the revised design. The journal's 22:57 [decision] entry and techspec § Decisions record that design:
- The distance slider sets the true closest approach r0, and b = r0/√(1 − r_s/r0) is derived from it.
- The drawn ray is line, then an arc of radius r0, then a line. The outgoing line is turned by exactly `drawnDeflection`.
- Black-hole capture of light is r0 ≤ 1.5 r_s.
- Marble capture is decided by an exact Schwarzschild effective-potential test, `fallsIn`.

`state.ts` wiring is unchanged since cycle 1 and still correct. `fabric.test.ts` was strengthened.

All cycle 1 findings are resolved (table below). Typecheck, eslint and the 681 unit tests pass. The physics checks out:
- I verified `fallsIn` analytically: L = γvd, E² = (1 − r_s/d)γ², V(r) = (1 − r_s/r)(1 + L²/c²r²), and the turning-point direction test.
- I also verified it numerically. Over the black-hole slider range d ∈ [3, 4.5] r_s, capture flips exactly at the GR circular speed (f ≈ 1.22 at 3 r_s, 1.13 at 4.5 r_s). Escape at f = √2 matches the GR E² ≥ 1 boundary, because β² = r_s/d in both cases.
- No marble that is not captured is drawn inside the horizon.

What remains are new edge cases on custom or compact stars. None of them blocks this task.

### Cycle 1 findings: status

| Finding | Status | Evidence |
|---|---|---|
| C1: drawn turn ≠ printed angle | Resolved | `bentRay` (`launch.ts:99-111`): the tangent at the arc end is (cos δ, −sin δ), and the outgoing line runs to the ±VIEW edge. The test asserts the entry heading is 0 and the exit heading is −drawn to 1e-9, and that the closest point is r0, for the sun, neutron star and black hole at t ∈ {0, 0.4, 0.8, 1}. The entry height is r0/extent, which the techspec now documents. |
| H1: marble capture rule | Resolved | `fallsIn` (`launch.ts:173-186`) is exact. The techspec and journal record the change from h < 2 r_s c. |
| H2: weak drawn-angle test | Resolved | The test now uses a 1e-9 tolerance across 3 bodies and 4 slider positions, plus a check of `bentRay` geometry on its own. |
| M1: endpoint rounding | Resolved | `distanceFromPosition` returns `extent`/`lo` exactly. The neutron star at t = 1 passes with r0 === R (tested). |
| M2: GR closest approach for compact stars | Resolved | r0 is now the true GR closest approach, so "r0 < R hits" is exact. The slider stops at max(R, 1.5 r_s). |
| M3: capture tests could not tell the rules apart | Resolved | The tests include 3 r_s at f = 1 (falls in, although the Newtonian periapsis is 3 r_s), 2.5 r_s at √2 (escapes), and the GR circular orbit at 6 r_s (survives). |
| L1: MAX_DRAWN | Resolved | Removed. k = 0 is bounded by 2 r_s/b_crit ≈ 44°, and k > 0 lands in (6°, 60°]. |
| L2: sweep end points | Mostly resolved | The end points sit on the stop circle. The remaining angle quantisation is covered by L2 below. |
| L3: `heading` doc, URL length | Resolved | The doc is fixed, and `ld`/`lf` are rounded to 4 and 2 decimals. The round trip is tested. |

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/scenarios/fabric/launch.ts | ⚠️ Issues | 2 Medium, 3 Low |
| web/src/scenarios/fabric/state.ts | ✅ OK | 0 |
| web/src/scenarios/fabric/fabric.test.ts | ✅ OK | 1 Low |

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

No high findings.

### 🟡 Medium

**M1. Marble launch speed can exceed c for compact custom stars.** `launch.ts:41-44` (`minDistance`, marble branch), `launch.ts:207`.

For a body with a surface, the marble's minimum distance is R, and v = f·√(GM/d) = f·c·√(r_s/2d). With f = MAX_SPEED = 1.8, v ≥ c whenever d < 1.62 r_s. `bodyOf` allows R down to 9/8 r_s (Buchdahl), so custom objects reach this case. I measured v/c at the surface with f = 1.8:

| R / r_s | v / c |
|---|---|
| 1.2 | 1.16 |
| 1.4 | 1.08 |
| 1.6 | 1.006 |
| 2.0 | 0.90 |

The Newtonian conic still draws an "escape" for a launch faster than light. The black-hole branch avoids this on purpose (its doc says 3 r_s keeps "launch speeds below c"), but the star branch does not. The presets are safe (the neutron star is at R ≈ 2.9 r_s, giving 0.75c).

Suggested fix, any one of:
- Make the marble minimum `Math.max(body.radius, 3 * rs)` for stars as well. This is consistent with the black-hole ISCO choice.
- Cap `f` so that v < c, for example `f ≤ 0.99 / Math.sqrt(rs / (2 * d))`, and expose the cap to the UI.
- Mark `caveat` and let task 2.0 say so.

Add a test with `{ mass, radius: 1.2 * rs }`.

**M2. The marble "hits" rule is Newtonian even where the exact rule is available, so the neutron star shows "orbit" where GR has the marble hit the surface.** `launch.ts:239-245`.

The techspec applies the exact `fallsIn` rule only to black holes, and the code follows that. Yet the same effective-potential test, with the inner stop at R instead of r_s, is the exact "reaches the surface" rule. For the neutron-star preset (R ≈ 2.9 r_s, inside the ISCO at 3 r_s), the two disagree:

| d, f | Newtonian | GR (barrier scan down to R) |
|---|---|---|
| 1.2 R, f = 1 | orbit (circular) | hits the surface |
| 1.5 R, f = 1.1 | orbit | hits the surface |

The `caveat` flag is set (periapsis < 10 r_s), so the result is not silent. Still, the reasoning that drove the H1 fix ("exact strong-field facts kept honest") applies here too, and the change is small: add an `inner` radius parameter to `fallsIn` (default r_s) and use it with R for stars. Adopting it changes a techspec decision, so log a `decision` and update techspec § Decisions. Otherwise, have the task 2.0 caveat text say that close to compact stars the real path can differ in outcome, not only in shape.

### 🟢 Low

- **L1. The boundary at r0 = 1.5 r_s is inconsistent.** `launch.ts:43, 137`. For a black hole, `r0 <= 1.5 * rs` is captured. A custom star squeezed below its photon sphere stops its slider at exactly 1.5 r_s, and there `radius !== null` → "pass", shown at 44.1° (with the caveat). The same r0 gives two outcomes. Physically it is the unstable photon orbit, so neither outcome is exact, but the endpoint looks odd. Consider a slightly larger minimum (`1.5 * rs * (1 + 1e-6)`), or the same inclusive comparison for both.
- **L2. Sweep end points are quantised by one sample.** `launch.ts:228-231`. The stop point has the exact radius (R or 2·extent) but sits at the angle of the first sample past the crossing, which can be up to 1° late with 360 samples. For "hits" the crossing angle is closed-form, so it can be exact: `cos(θ − ω) = (p / R − 1) / e`. This is cosmetic.
- **L3. Robustness of the exported `fallsIn`.** `launch.ts:173-186`.
  - It has no guard for β ≥ 1, where `gamma2` becomes ≤ 0 or Infinity and the result is meaningless. Callers keep β ≤ 0.735 today.
  - The 4000-step scan can miss a barrier that only grazes E² (measure-zero in practice).
  - An early `if (v >= SPEED_OF_LIGHT) throw …` or a clamp would make the contract explicit.
- **L4. The `"hits"` light outcome cannot be reached from the slider.** The slider now stops at max(R, 1.5 r_s), so the outcome is only reachable through the API. That is fine, but task 2.0 can skip UI copy for it. Alternatively, document that it is API-only.
- **L5. Test constants are hand-written.** `fabric.test.ts`, "light and orbits" block. `6.6743e-11` and `299_792_458` are hard-coded, while `GRAVITATIONAL_CONSTANT` and `SPEED_OF_LIGHT` are exported from `../../physics`. Import them so the tests cannot drift from the single physics source.

## ✅ Positive Highlights

- The redesign resolves the review's core risk structurally instead of by tolerance. The ray's turn is now an exact construction, and the test proves it to 1e-9 on several presets and slider positions.
- Parameterising by the closest approach r0 is the right physical choice. It makes "hits the surface" exact, gives b from the exact Schwarzschild relation, and reduces black-hole capture to r0 ≤ 1.5 r_s (equivalent to b ≤ b_crit, which is tested).
- `fallsIn` is a correct, compact implementation of the Schwarzschild effective potential. The tests were chosen to tell it apart from the Newtonian cut: 3 r_s at f = 1, 2.5 r_s at √2 with the 0.632c vs 0.577c reasoning in a comment, and the GR circular orbit at 6 r_s.
- Exact slider endpoints, plus the neutron-star graze test, close the rounding issue for good.
- The design change was handled by the process: a `decision` journal entry, an updated techspec § Decisions and Tests, and the removal of dead code (MAX_DRAWN).
- URL handling stays additive and back-compatible. Rounding is tested.

## Standards Compliance

Standards source: CLAUDE.md, docs/CONSTITUTION.md, the web ESLint config and the established style of `web/src/scenarios/fabric/*`. Prettier reports differences, but the project has no Prettier config and does not enforce it in `lint`, so this is not a finding.

| Standard | Status |
|----------|--------|
| Project code conventions | ✅ |
| Lint (`npx eslint src/scenarios/fabric`) | ✅ |
| Typecheck (`npx tsc --noEmit -p .`: 0 errors) | ✅ |
| Physics single source (`web/src/physics`; invariant `deflection === lightBending(b)`) | ✅ |
| Techspec decisions followed (revised 22:57) | ✅ |
| Tests (`npx vitest run`: 681 pass; cover every techspec Tests item for 1.0) | ✅ |

## Recommendations

1. M1: keep marble launch speeds below c for compact custom stars (clamp the minimum distance or the speed) and add a test.
2. M2: decide with a logged `decision` whether to extend `fallsIn` to "reaches the surface" for stars. If not, make the task 2.0 caveat copy cover a wrong outcome.
3. L1–L5 as convenient. L5 (import the physics constants in tests) is trivial.

## Verdict

**APPROVED WITH OBSERVATIONS.** All cycle 1 findings are resolved, and the invariant and the "drawn path agrees with the stated angle" risk are now enforced by construction and tested to 1e-9. The two Medium items concern custom or compact stars (superluminal marble launches below R ≈ 1.62 r_s, and the Newtonian outcome near the neutron star). They do not affect the presets' black-hole or light behaviour and can be handled alongside task 2.0 or recorded as decisions.
