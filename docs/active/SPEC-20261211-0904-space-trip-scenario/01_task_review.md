# Review: Task 01 - Scenario core: presets, slider scale, URL state, durations, results

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 01_task.md
**Review cycle:** 1/3
**Status:** CHANGES REQUESTED

## Summary

Commit e744b3b adds five pure modules under `web/src/scenarios/space-trip/` (presets, scale, state, duration, compute) and four test files. The code is small, typed and easy to read. All physics goes through `web/src/physics`, the state holds only the gap (P-7), there are no React or DOM imports, and user-facing text is built with `Intl`. Tests, typecheck and lint all pass.

Two problems block approval:

1. The URL decoder accepts custom distances that overflow to `Infinity`, and `computeTrip` then throws. The techspec says invalid URLs never throw.
2. Subtask 1.2's "stop snapping" is not implemented, and the techspec unit test "each stop's gap round-trips" is missing.

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/scenarios/space-trip/presets.ts | ✅ OK | 1 (Low) |
| web/src/scenarios/space-trip/scale.ts | ⚠️ Issues | 3 (High, Medium, Low) |
| web/src/scenarios/space-trip/state.ts | ❌ Critical | 3 (Critical, Medium, Low) |
| web/src/scenarios/space-trip/duration.ts | ⚠️ Issues | 2 (Medium, Low) |
| web/src/scenarios/space-trip/compute.ts | ⚠️ Issues | 1 (Medium, cause is upstream) |
| web/src/scenarios/space-trip/scale.test.ts | ⚠️ Issues | covered by the High finding |
| web/src/scenarios/space-trip/state.test.ts | ⚠️ Issues | covered by the Critical finding |
| web/src/scenarios/space-trip/duration.test.ts | ⚠️ Issues | covered by Medium M-2 |
| web/src/scenarios/space-trip/compute.test.ts | ✅ OK | 0 |

## Findings

### 🔴 Critical

**C-1: A decodable URL makes `computeTrip` throw (huge custom distance overflows)**
`state.ts:39` (`isValidDistance`), `state.ts:62-67`, `compute.ts:28-34`

`isValidDistance` checks only `Number.isFinite(v) && v > 0`. As a result, `?v=1&d=custom&dist=1e300&unit=ly` decodes to a "valid" state. Then `lightYearsToMeters(1e300)` evaluates to `Infinity`, and `tripTimes` throws `PhysicsInputError("distance must be finite …")`. Once the island is wired up, this crashes the island when the page loads from a crafted or mistyped shared link. That breaks the techspec contract ("Errors from invalid URLs are handled by falling back to defaults, never thrown") and P-4.

Slightly smaller values fail without throwing. With `dist≈1e292` ly on a round trip, the path is `Infinity`, so `earth = Infinity` and `difference = Infinity − Infinity = NaN`. The `km` unit overflows in the same way.

I checked this numerically: `1e300 * LIGHT_YEAR === Infinity`.

Fix: put an upper bound on the custom distance at the validation boundary, check it in metres, and add tests.

```ts
// state.ts
const MAX_DISTANCE_M = lightYearsToMeters(1e11); // beyond the observable universe; keeps all times finite
export const isValidDistance = (v: number, unit: DistanceUnit): boolean => {
  if (!(Number.isFinite(v) && v > 0)) return false;
  const m = unit === "ly" ? lightYearsToMeters(v) : kilometersToMeters(v);
  return Number.isFinite(m) && m <= MAX_DISTANCE_M;
};
```

Also add `"v=1&d=custom&dist=1e300&unit=ly"` and `"…&unit=km"` to the "rejects a bad custom distance" cases, plus a test that `computeTrip(decodeState(q))` never throws for those inputs. Task 3's custom-distance input should reuse the same validator.

### 🟠 High

**H-1: Stop snapping (subtask 1.2) is missing, and so is the techspec test "each stop's gap round-trips"**
`scale.ts` (whole file), `scale.test.ts:28-35`

Subtask 1.2 requires "stop snapping". The techspec says "`scale.ts`: … Snaps to stops" and "Stops snap to their exact gap". `scale.ts` has no snapping code. `positionToGap` turns any integer slider position into a non-stop gap, so dragging the slider can never land exactly on 50%, 90%, 99% or 99.99%. Those positions are fractional: for example, `gapToPosition(0.01) ≈ 731.6`.

The techspec unit-test list includes "each stop's gap round-trips". The current test only checks that stops are inside the range and in order.

Fix: add a snapping helper, for example:

```ts
/** Gap for a slider position, snapped to a labelled stop when within `tolerance` positions. */
export function positionToSnappedGap(position: number, tolerance = 4): number {
  for (const s of SPEED_STOPS) if (Math.abs(gapToPosition(s.gap) - position) <= tolerance) return s.gap;
  return positionToGap(position);
}
```

Also add tests: `positionToGap(gapToPosition(stop.gap))` ≈ `stop.gap` (relative 1e-9), and the snapped value equals `stop.gap` exactly near each stop. If the agreed design is that only the stop buttons give exact values (techspec § Known Risks), record that decision and update subtask 1.2. In either case, the round-trip test is still required.

### 🟡 Medium

**M-1: The slider's lower bound and the decoder's gap bound disagree, and `GAP_MAX` is unused**
`scale.ts:12`, `state.ts:12,22`

`scale.ts` exports `GAP_MAX = 1 − 1e-7`, which nothing uses. `state.ts` defines its own `GAP_UPPER = 1 − 1e-9`. A URL gap in `(1 − 1e-7, 1 − 1e-9]` is accepted, but the slider clamps it to position 0 (β = 1e-7). The thumb then shows a faster speed than the results. Also, the comment in `state.ts:12` says `≤`, while the techspec says `< 1 − 1e-9`.

Fix: use one constant. Either import `GAP_MAX` from `scale.ts` into `isValidGap`, or document that the slider clamps while the state keeps the exact value. Then delete the unused export or use it.

**M-2: The duration tests do not cover the unit boundaries the techspec asks for**
`duration.test.ts:5-15`

The techspec asks for "unit choice at each boundary". The tests use mid-range values (30 s, 600 s, 7200 s …). Add the exact edges: `1e-3`, `1`, `60`, `3600`, `SECONDS_PER_DAY`, `JULIAN_YEAR`, and the compact switch at `9_999` / `10_000` years.

**M-3: The "behind" comparison at everyday speeds is about 1–2% off (cause is in `web/src/physics`, outside this task)**
`compute.ts:35-37` consumes `tripTimes().difference`

`special.ts:75-76` computes `difference = earth − earth·sqrt(g(2−g))`, which cancels catastrophically when β is small. I checked this numerically:

- Moon at β = 1e-7: the result is 6.519e-8 s against 6.411e-8 s exact, an error of 1.7%.
- Moon at car speed: the error is 0.15%.

With 3 significant digits, these values reach the "your clock is … behind" sentence, which conflicts with P-1 ("no approximations in displayed results", 1e-9 relative). The stable form is `earth · β² / (1 + sqrt(1 − β²))`, with β = 1 − gap. The fix belongs in the physics module, which mirrors the Python library under P-2. Recording it here so the user can decide how to handle it. This task is not the place to change it.

### 🟢 Low

- **L-1** `state.ts:24-29`: the `as Destination` and `as ScenarioState` casts on `Object.freeze` hide the type. Prefer `satisfies ScenarioState` with a `Readonly` type, or `structuredClone` defaults. Note that `decodeState` returns the frozen `DEFAULT_STATE` itself on a bad version. That is fine as long as callers never mutate it.
- **L-2** `state.ts`: the techspec's interface puts `DestinationId` in `state.ts`. It lives in `presets.ts` and is not re-exported. Consider `export type { DestinationId } from "./presets"`.
- **L-3** `duration.ts:10-19`: because the unit is picked before rounding, 59.99 s formats as "60 seconds" (checked). The same happens at the other edges. Consider rounding to 3 significant digits first, then picking the unit.
- **L-4** `scale.ts:14-15,25`: `NaN` passes through both functions (`Math.max(NaN, 0)` is `NaN`). Radix never sends NaN, but a guard such as `Number.isNaN(position) ? 0 : …` is cheap.
- **L-5** `presets.ts`: there is no direct test. The Proxima value is checked indirectly through `compute.test.ts`. A small table test of the six distances against the techspec values would catch a typo in Moon, Mars, Sun, galactic center or Andromeda.

## ✅ Positive Highlights

- The invariants hold: every number comes from `web/src/physics`, there is no inline formula, and the state is gap-only (P-7). `g=1e-6` encodes as `"0.000001"` and round-trips exactly.
- Per-field fallback in `decodeState` is clear and well tested: garbage `d`, gap 0 / 1 / > 1 / below the minimum / NaN / empty, negative age, bad unit, and `v=2` / a missing `v`.
- `compute.test.ts` checks against `tripTimes` with exact equality, not just approximate values. That is a good guard against drift.
- `formatDuration` uses `Intl` unit and compact notation, so no unit names are hard-coded (P-3). "2.54 million years" is tested.
- The scale is monotonic over all 1001 integer positions and is invertible, and both properties are tested directly.
- The modules are small and dependency-free, with useful header comments that point to the techspec.

## Standards Compliance

Standards source: docs/CONSTITUTION.md (P-1…P-7), CLAUDE.md, web ESLint config (incl. i18next/no-literal-string), techspec.md

| Standard | Status |
|----------|--------|
| Project code conventions | ✅ |
| Lint / format (`npm run lint`) | ✅ passes |
| Typecheck (`npm run check`) | ✅ 0 errors, 0 warnings (14 hints, pre-existing) |
| P-1/P-2: physics only via `web/src/physics` | ✅ (see M-3 for an upstream precision issue) |
| P-3: no literal strings, numbers via Intl | ✅ |
| P-4: URL state reproduces the scenario | ❌ C-1 (crashing URL) |
| P-7: gap-only state | ✅ |
| No React/DOM in `web/src/scenarios/` | ✅ |
| Tests (`npm test`) | ⚠️ 284/284 pass. Missing: stop round-trip (H-1), duration boundaries (M-2), overflow cases (C-1) |

## Recommendations

1. Fix C-1: bound custom distances in metres in `isValidDistance`, add overflow tests, and add a "decode never makes computeTrip throw" test.
2. Fix H-1: implement stop snapping in `scale.ts` (or record the buttons-only decision and amend subtask 1.2), and add the stop round-trip test.
3. Fix M-1 and M-2: use one gap upper bound and add the duration boundary tests.
4. Bring M-3 to the user. It is a P-1 precision issue in `web/src/physics` (and probably in the Python reference too). The user decides whether to fix it now or open a new SPEC.
5. The Low items are optional.

## Verdict

**CHANGES REQUESTED.** There is one Critical finding (C-1: a valid-looking URL crashes the computation) and one High finding (H-1: required stop snapping and its test are missing). Both fixes are small and local to `state.ts` and `scale.ts` plus tests. After they are fixed and the Medium items are handled, the task should be ready for approval in cycle 2.
