# Review: Task 01 - Scenario core: presets, slider scale, URL state, durations, results

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 01_task.md
**Review cycle:** 2/3
**Status:** APPROVED WITH OBSERVATIONS

## Summary

Cycle 2 reviews commit fd3b1c2, which fixes the cycle-1 findings on top of e744b3b. Commit b47eeba (task 2.0) is on the same branch but is not part of this review.

- **C-1 (fixed):** `isValidDistance(v, unit)` now converts the value to metres and rejects anything above `MAX_DISTANCE_M = lightYearsToMeters(1e11)`. A new test decodes crafted URLs, runs `computeTrip` on them, and checks that every output is finite.
- **H-1 (fixed):** `positionToGapSnapped(position, stops)` returns a stop's exact gap when the position is within `SNAP_RADIUS = 6` of that stop. The techspec test "each stop's gap round-trips" is now present.
- **M-1 (partly fixed):** the unused `GAP_MAX` is gone. The slider-clamp and `≤`/`<` mismatch remains (see L-1).
- **M-2 (mostly fixed):** each unit boundary now has a test at its exact value. The 9,999 → 10,000-year compact-notation switch still has no test (see L-2).
- **M-3:** out of scope. It is a physics-module precision issue that has been escalated to the user, and it does not block this task.

Tests, typecheck and lint all pass. No Critical or High findings remain.

Note on how this was run: while this review was running, the working tree was switched to `chore/plan-lib-precision`, where the Space Trip files do not exist. To avoid disturbing that work, I did not check anything out. I extracted the tree at fd3b1c2 with `git archive` into the scratchpad and ran the checks there.

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/scenarios/space-trip/state.ts | ✅ OK | 1 (Low L-1) |
| web/src/scenarios/space-trip/scale.ts | ✅ OK | 1 (Low L-4) |
| web/src/scenarios/space-trip/duration.ts | ✅ OK | 1 (Low L-3) |
| web/src/scenarios/space-trip/state.test.ts | ✅ OK | 0 |
| web/src/scenarios/space-trip/scale.test.ts | ✅ OK | 0 |
| web/src/scenarios/space-trip/compute.test.ts | ✅ OK | 0 |
| web/src/scenarios/space-trip/duration.test.ts | ✅ OK | 1 (Low L-2) |

## Findings

### 🔴 Critical

No critical findings. C-1 is resolved. `state.ts:41-46` validates in metres for both units, and `decodeDestination` (`state.ts:72`) checks the unit before it calls the validator. Overflow vectors `1e300`/`1e292` ly and `1e30` km fall back to the default. The cap value `1e11` ly is accepted. The `compute.test.ts` block "decoded URLs never break the calculation" covers the worst case: the cap distance at the slowest gap, on a round trip, with age 150. All outputs stay finite.

### 🟠 High

No high findings. H-1 is resolved. `scale.ts:39-46` snaps to the nearest stop within `SNAP_RADIUS`. I computed the stop positions: car ≈ 49, Parker ≈ 284, 50% = 500, 90% ≈ 561, 99% ≈ 649, 99.99% ≈ 825. They are much more than 2 × 6 apart, so no two snap windows overlap. The tests cover the exact round-trip for every stop, the radius edge on both sides, and exact gaps for the four labelled percentages from integer positions.

### 🟡 Medium

No medium findings.

### 🟢 Low

- **L-1 (what remains of M-1)** `state.ts:23` (`GAP_UPPER = 1 - 1e-9`) and `scale.ts:24-29`. A URL gap in `(1 − 1e-7, 1 − 1e-9]` is still valid state, but `gapToPosition` clamps it to position 0. The thumb then shows 108 km/h while the results use the slower speed from the URL. This only happens with a hand-crafted link, and the results themselves stay exact. Separately, the techspec says `gap < 1 − 1e-9` but the code accepts `≤` (also in the comment at `state.ts:13`). Fix: either make `isValidGap` use `<` and add a one-line comment that the slider clamps while the state keeps the exact value, or amend the techspec to `≤`.
- **L-2 (what remains of M-2)** `duration.test.ts`. The compact-notation switch in `formatDuration` (`Math.abs(value) >= 10_000` years) has no boundary test. Also, no case checks a value just below each boundary. Suggestion:
  ```ts
  expect(formatDuration(9_999 * JULIAN_YEAR, "en")).toBe("10,000 years"); // 3 sig. digits, not compact
  expect(formatDuration(10_000 * JULIAN_YEAR, "en")).toBe("10 thousand years");
  ```
  The first case also shows cycle-1 L-3 (the unit is picked before rounding), which is still open and optional.
- **L-3** `duration.ts:21-30` together with the new cap. At the cap, results are finite but very large. I checked `formatDuration` output: 1e18 years → "1,000,000 trillion years", and the slow round-trip case → "200,000,000,000,000 trillion years". This is correct, but hard to read. Task 3 (custom distance input) or the copy review may want scientific notation above roughly 1e15 years, or a lower cap. The cap also does not appear in the techspec, § Data Models, and the custom-distance input in task 3 must reuse `isValidDistance(v, unit)` so that the input and the URL decoder accept the same values.
- **L-4** `scale.ts:39`. `positionToGapSnapped` has no consumer yet. The island from task 2 does not use it. The slider task must call it (with `SPEED_STOPS`) instead of `positionToGap`, otherwise H-1 is only fixed on paper. The `stops` parameter keeps the module free of `presets`, which is fine.
- Cycle-1 L-1, L-2, L-4 and L-5 (frozen-default casts, `DestinationId` re-export, NaN guard, presets table test) are unchanged. They are optional.

## ✅ Positive Highlights

- The C-1 fix sits at the right boundary. Validation is in metres, so `ly` and `km` share one rule, and the unit is checked before it is used.
- The "decoded URLs never break the calculation" test checks the actual property that P-4 needs, finite output from `computeTrip`, not just the validator.
- Snapping picks the closest stop, not the first match, and takes the stops as a parameter, so `scale.ts` stays independent of the presets.
- Both the cap and the snap radius are exported constants that are covered by tests at their edges.
- The fix commit is small and focused, and its message maps each change to the finding it fixes.

## Standards Compliance

Standards source: docs/CONSTITUTION.md (P-1…P-7), CLAUDE.md, web ESLint config (incl. i18next/no-literal-string), techspec.md

| Standard | Status |
|----------|--------|
| Project code conventions | ✅ |
| Lint / format (`npm run lint`) | ✅ exit 0 |
| Typecheck (`npm run check`) | ✅ 0 errors, 0 warnings (14 hints, pre-existing) |
| P-1/P-2: physics only via `web/src/physics` | ✅ (M-3 escalated separately) |
| P-3: no literal strings, numbers via Intl | ✅ |
| P-4: URL state reproduces the scenario, never throws | ✅ (L-1: thumb clamp for out-of-slider gaps) |
| P-7: gap-only state | ✅ |
| No React/DOM in `web/src/scenarios/` | ✅ |
| Tests (`npm test`) | ✅ 302/302 pass at fd3b1c2 (space-trip: state 22, duration 16, compute 10, scale 9). Python suite not re-run: no Python changes in this task |

## Recommendations

1. When the slider is built, wire `positionToGapSnapped(pos, SPEED_STOPS)` into it, and reuse `isValidDistance(v, unit)` in the custom-distance input (L-4, L-3).
2. Align the gap upper bound with the techspec (`<` vs `≤`) and add a note that the slider clamps (L-1).
3. Add the 9,999 / 10,000-year formatting test (L-2).
4. Record the 1e11 ly cap in techspec § Data Models, and decide how very large durations should be displayed (L-3).
5. M-3 is still with the user (physics precision at low β).

## Verdict

**APPROVED WITH OBSERVATIONS.** The Critical finding C-1 and the High finding H-1 from cycle 1 are fixed and covered by tests. No Critical or High findings remain. The remaining items are Low and can be handled in tasks 2 and 3 or as small follow-ups.
