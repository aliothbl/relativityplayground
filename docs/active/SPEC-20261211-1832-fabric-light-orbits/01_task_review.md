# Review: Task 01 - Launch core

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 01_task.md
**Review cycle:** 1/3
**Status:** CHANGES REQUESTED

## Summary

Commit 8d9bbc7 adds `web/src/scenarios/fabric/launch.ts`, which covers the log distance mapping, the light path (weak-field angle from `lightBending`, a hyperbola drawn with the same δ × 10^k, capture below b_crit, and hits), and the marble path (Newtonian conic plus the orbit, escape, hits and captured outcomes). It also adds the `launch` field and the `l`/`ld`/`lf` URL params in `state.ts`, plus Vitest cases. Typecheck, lint and all 679 unit tests pass.

The invariant holds. The shown `deflection` is exactly `lightBending(b, {mass})` and the test asserts it with `toBe`. The 1.75″ Sun case is reproduced. The marble conic is correct: e = |f² − 1|, p = d f², the start is the periapsis for f ≥ 1 and the apoapsis for f < 1, the vis-viva energy is right, and the Kepler period is right. URL back-compat is additive and sound.

Three problems block approval:
- The SPEC's named risk, "drawn paths that disagree with the stated angle", does happen. Once the path is cut off at 1.5 view units, the visible turn can be about half the stated drawn angle, and the test tolerance hides this.
- The marble capture rule does not follow the techspec decision, and its comment claims an equivalence that is false.
- At the slider's surface end, a grazing ray "passes" or "hits" depending on floating-point rounding. It hits for the neutron star preset.

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/scenarios/fabric/launch.ts | ❌ Critical | 1 Critical, 1 High, 2 Medium, 3 Low |
| web/src/scenarios/fabric/state.ts | ✅ OK | 0 |
| web/src/scenarios/fabric/fabric.test.ts | ⚠️ Issues | 1 High, 1 Medium |

## Findings

### 🔴 Critical

**C1. The drawn ray does not turn by `drawnDeflection` within the drawn extent. The angle and the path disagree, which is the SPEC's named risk.** `launch.ts:70-89` (`hyperbola`), `launch.ts:29` (`OUT = 1.5`), `launch.ts:139`.

`hyperbola` sets the closest approach `rp = b/extent` and drops every sample with r > 1.5. Asymptotes are only reached far beyond that radius, so the segment that is drawn turns by much less than the printed angle whenever b is a sizeable fraction of the view. I measured the end-segment headings (the same method as the test) with presets at slider t = 0:

| preset, t | drawnDeflection | visible turn | entry heading | entry y (view) |
|---|---|---|---|---|
| neutron-star, 0 | 98.7° | 54.3° | −22.2° | 1.43 (outside the ±1 box) |
| earth, 0 | 39.8° | 26.5° | −6.7° | 1.21 |
| black-hole, 0 | 25.5° | 17.4° | −4.0° | 1.13 |
| earth, 0.6 | 91.5° | 78.6° | −6.5° | 0.82 |
| sun, 1 | 48.6° | 47.1° | −0.8° | 0.37 |

There is a second effect. Because `rp = b`, the incoming asymptote sits at the hyperbola's impact parameter b·√((e+1)/(e−1)), not at b. The ray therefore enters above the slider's b, by 9 % at 10° and by about 55 % at 48° (the Sun at its surface). That contradicts the doc comment "enters from the left horizontally", and the panel will print "bend drawn × 10^k" next to a picture that visibly bends less.

Suggested fix:
1. Make the asymptotes real in the picture. Sample the hyperbola out to a large radius (for example `max(OUT, 50 * rp)`) and let the SVG viewBox clip it. Or sample the hyperbola to OUT and then extend the first and last points along the exact asymptote directions (0 and −δ).
2. Decide what b means in the drawing and say so in the comment. The weak-field-consistent choice is that b is the impact parameter, so `rp = y * Math.sqrt((e - 1) / (e + 1))`. The ray then enters at height b and the deflection belongs to that b. The drawn ray could then dip inside the disc at the surface end when strongly exaggerated (rp < R/extent). The UI can draw that, or clamp `rp >= R/extent` and accept the offset with a note. Either way, record the choice in the techspec or journal.

### 🟠 High

**H1. The marble capture rule differs from the techspec decision, and the comment claims a false equivalence.** `launch.ts:154-159, 190`.

The techspec § Decisions and the journal decision entry say a marble is captured when the angular momentum h < 2 r_s c (L < 4GM/c). The code uses `periapsis < 2 * rs`, and its comment says the two are the same. They are not. For a Newtonian parabolic orbit, h = 4GM/c corresponds to periapsis h²/(2GM) = 8GM/c² = 4 r_s. GR's marginally bound periastron of 2 r_s is a GR radius and does not carry over to the Newtonian conic.

In practice, the code calls these cases "orbit" or "escape":
- black hole, d = 3 r_s, f = 1: h ≈ 2.45 GM/c. That is below 2√3 GM/c, so GR has no centrifugal barrier and the marble plunges at any energy.
- d = 2.5 r_s, f = √2: h ≈ 3.16 GM/c and E ≥ 0, so GR captures it.

The <10 r_s caveat softens this, but the outcome label itself is wrong.

Suggested fix: follow the decision.

```ts
const C = 299_792_458; // or import SPEED_OF_LIGHT from ../../physics if exported
if (radius === null && h < 2 * rs * C) { ...captured... }
```

If you prefer a different rule (L < 2√3 GM/c is "captured for sure"), that changes the techspec decision. Log it as a `decision` and update techspec.md. Do not change it silently.

**H2. The test for the drawn deflection is too weak to protect the invariant's companion risk.** `fabric.test.ts`, "draws the ray bent by exactly the drawn angle…".

- The tolerance is 0.1 rad (5.7°) against drawn angles as small as 10° (0.17 rad).
- Only the Sun is tested, which is the preset where the truncation error happens to be smallest (≤ 3.5°).
- It uses the tangents at r = 1.5 instead of the asymptotes.

C1 passes this test. The techspec's Tests section asks for asymptotes that "differ by exactly drawnDeflection".

Suggested fix: after C1, assert the entry and exit directions to within about 1e-3 rad, for every preset and several t values (include neutron-star t = 0 and earth t = 0.6). Also assert that the entry height equals b/extent (or the documented rp convention). Testing `hyperbola()` directly is also worthwhile: check that the points satisfy r(1 + e cos θ) = p and that the asymptote angle is acos(−1/e).

### 🟡 Medium

**M1. At slider t = 1, a grazing ray passes or hits depending on rounding.** `launch.ts:36-40, 118`.

`distanceFromPosition(1, …)` computes `exp(log(extent) + (log(lo) − log(extent)))`, which is not exactly `lo`. Measured `b − R`:

| preset | b − R | outcome |
|---|---|---|
| earth | +5.6e-9 m | pass |
| sun | +2.4e-7 m | pass |
| white-dwarf | +4.7e-9 m | pass |
| neutron-star | −7.3e-12 m | **hits** |

AC-1 (the Sun at b = 1 R☉ shows 1.75″) only works because the rounding happens to go the right way.

Fix: return the endpoints exactly.

```ts
if (c >= 1) return lo; if (c <= 0) return extent;
```

Or compare with a relative epsilon (`b < radius * (1 - 1e-12)`). Add a test that every preset with a surface gives "pass" at t = 1.

**M2. Strong-field honesty for compact stars with a surface.** `launch.ts:110-128`.

`bodyOf` only turns a body into a black hole at or below the Buchdahl radius (9/8 r_s). A custom compact star with R < b_crit therefore lets rays with R ≤ b < b_crit "pass" with a drawn bend, while GR has them hit the surface. The neutron-star preset also "passes" for b between R and about 14.8 km. The caveat flag is set in both cases, and the techspec rule is "b below the star's radius hits", so this follows the spec. Still, the exact rule costs one line:

- R ≥ 1.5 r_s: hits iff b < R/√(1 − r_s/R)
- R < 1.5 r_s: hits iff b < b_crit

Consider adopting it as a logged decision, or at least note it in the caveat text in task 2.0.

**M3. The capture tests do not tell the rule apart.** `fabric.test.ts`.

`marblePath(hole, 10 rs, 0.4)` gives periapsis ≈ 0.87 r_s and h ≈ 1.8 GM/c, so it is "captured" under both the implemented rule and the techspec rule. Add a case between the two rules, such as d = 3 r_s with f = 1 (captured under h < 4GM/c), and a case just outside, such as d = 20 r_s with f = 1, which is already present.

### 🟢 Low

- **L1.** `launch.ts:131`: `MAX_DRAWN` (120°) can never bind. With minimal k, k > 0 gives under 100°, and k = 0 is at most 2/1.125 rad ≈ 102° at the Buchdahl limit. If it ever did bind, "× 10^k" would be false. Remove it, or expose a `capped` flag so the label can say so.
- **L2.** `launch.ts:183-185`: `sweep` pushes the first sample past the stop radius, so "hits" and "captured" paths end slightly inside the surface or the 2 r_s circle. Interpolate the last point onto the stop radius, or drop it. This is cosmetic.
- **L3.** `launch.ts:217`: the `heading` doc says "from point i to point j", but the parameters are `a` and `b`. `encodeLaunch` writes `String(l.d)`, which gives long URLs for slider floats. Consider rounding, for example `+l.d.toFixed(4)`.

## ✅ Positive Highlights

- The invariant is enforced structurally. The angle has one source (`lightBending`), and the test checks it with exact `toBe` equality and the 1.75″ ± 0.005″ value.
- The marble conic is clean and correct. e = |f² − 1|, the apsis choice (ω = π for f ≥ 1, 0 otherwise) and the clockwise sweep consistent with "launched straight up from the left" all check out analytically. Period, circular radius and the f = √2 boundary are tested.
- `captureImpact` (3√3/2 r_s) is correct and tested. The light caveat threshold matches 2 r_s/b > 0.1 rad exactly.
- URL handling is strictly additive. `l` absent gives null, so old v=1 links decode unchanged. Unknown kinds and out-of-range `ld`/`lf` fall back safely. Light ignores `lf` in both encode and decode, and the round trip is covered in the existing state-array test.
- The code is pure, with no DOM dependencies, and is typed throughout (no `any`).

## Standards Compliance

Standards source: CLAUDE.md, docs/CONSTITUTION.md, the web ESLint/Astro check config and the established style of `web/src/scenarios/fabric/*`.

| Standard | Status |
|----------|--------|
| Project code conventions | ✅ |
| Lint / format (`npm run lint`) | ✅ |
| Typecheck (`npm run check`: 0 errors) | ✅ |
| Physics single source (`web/src/physics`) | ✅ |
| Techspec decisions followed | ❌ (H1 capture rule) |
| Tests (679 pass; strength insufficient for C1, M3) | ⚠️ |

## Recommendations

1. Fix C1: draw real asymptotes, settle the b/rp convention and document it.
2. Fix H2: tighten the drawn-deflection test across presets and t values so it would have caught C1.
3. Fix H1: implement h < 2 r_s c as decided, or log a new decision and update the techspec.
4. Fix M1: return the exact endpoints from `distanceFromPosition` and add a per-preset grazing test.
5. Optional: M2 and M3, then the Low items.

## Verdict

**CHANGES REQUESTED.** The invariant on the shown number is met. But the drawn path visibly disagrees with the stated drawn angle (up to 44° short for the neutron star), and the marble capture rule deviates from the recorded techspec decision. Fix C1, H1, H2 and M1, then request review cycle 2.
