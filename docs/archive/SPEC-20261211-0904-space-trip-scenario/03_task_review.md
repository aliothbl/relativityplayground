# Review: Task 03 - Inputs: destination, speed slider with stops, trip mode and ages

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 03_task.md
**Review cycle:** 2/3
**Status:** APPROVED WITH OBSERVATIONS

## Summary

This cycle reviews fix commit 08a0b25, which follows the cycle-1 review of task commit b4c8839. Lint, typecheck, unit tests (309/309) and the Playwright suite (15/15) all pass.

H-1 is fixed for the keyboard. `positionToGapSnapped(position, stops, fromGap)` now skips any stop that is not strictly beyond the current gap in the direction of the move. It compares gaps, not positions, which is correct: the thumb sits at `Math.round(gapToPosition(gap))`, so a ±1 step always lands strictly on the intended side of the fractional stop position. Monotonicity holds: a faster move never returns a slower gap. The new unit tests and the e2e arrow-key test cover the cycle-1 reproduction. M-1, L-1, L-4, L-5 and L-6 are also fixed.

The direction rule adds one new problem. A pointer drag now oscillates inside every snap window (M-2 below). Speed stays monotonic overall, the stop buttons still set exact gaps, and no success criterion fails, so this does not block the task. It is a visible regression on the main mobile interaction, though, and the fix is local.

## Cycle-1 findings: status

| ID | Finding | Status |
|----|---------|--------|
| H-1 | Arrow keys stuck at labelled stops (default 50% is a stop) | ✅ Fixed. Direction-aware `fromGap`, 4 unit tests, e2e "arrow keys move the slider away from a stop in both directions". Side effect on drags: see M-2 |
| M-1 | Re-selecting Custom after loading a custom URL restored 10 ly | ✅ Fixed. The sync block now calls `setLastCustom(value)`. e2e "re-selecting Custom brings back the shared link's distance" |
| L-1 | Double announcement (`aria-live` plus thumb `aria-valuetext`) | ✅ Fixed. `aria-live` removed |
| L-2 | Speed shown twice (readout plus summary row) | ⏭ Moved to task 4.0 (results card), as cycle 1 recommended |
| L-3 | Unit select changes while the invalid text keeps the old state | ➖ Left as is. The invalid state is visible and flagged. This was an optional Low item, so no scope change |
| L-4 | Duplicate group names (legend plus `aria-label`) | ✅ Fixed. `aria-label` removed from both ToggleGroups, and the `destination_group_label` message was deleted |
| L-5 | Fractional ages accepted | ✅ Fixed. `isValidAge` uses `Number.isInteger`, which also covers URL decode (new `state.test.ts` case). The message now says "whole number of years" |
| L-6 | Max distance hard-coded in the message | ✅ Fixed. `{max}` comes from `maxDistanceText(locale)` (Intl compact long) using the new `MAX_DISTANCE_LY` constant |

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/scenarios/space-trip/scale.ts | ⚠️ Issues | M-2 (direction rule also applies to pointer drags) |
| web/src/components/space-trip/SpeedSlider.tsx | ⚠️ Issues | M-2 (call site) |
| web/src/scenarios/space-trip/scale.test.ts | ✅ OK | L-7 |
| web/src/components/space-trip/DestinationPicker.tsx | ✅ OK | 0 |
| web/src/components/space-trip/TripModeToggle.tsx | ✅ OK | 0 |
| web/src/scenarios/space-trip/labels.ts | ✅ OK | 0 |
| web/src/scenarios/space-trip/state.ts / state.test.ts | ✅ OK | 0 |
| web/src/i18n/en.json | ✅ OK | 0 |
| web/tests/space-trip.spec.ts | ✅ OK | 0 (M-2 has no drag test) |

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

No high findings.

### 🟡 Medium

**M-2: A pointer drag through a stop's snap window makes the thumb jump back and forth**
`web/src/scenarios/space-trip/scale.ts:48-51`; `web/src/components/space-trip/SpeedSlider.tsx:39-41`

The direction rule decides direction by comparing the new position with the current gap. During a drag, Radix reports the pointer's absolute position. So when a stop is snapped *ahead* of the pointer, the next pointer event is "slower" than the current gap, the stop is skipped, and the thumb jumps back to the pointer. The event after that is "faster" again and snaps onto the stop again. Reproduced with Playwright against `astro preview` (360×740 Pixel 7). Starting at `g=0.2` and dragging slowly to the right through the 90% stop (position ≈ 561), `aria-valuenow` per pointer move was:

```
553 554 555 561 557 561 559 561 561 562 563
```

Effects:
- The thumb and the readout flicker between "90%" and "89.x%". Each flip also calls `history.replaceState`.
- Releasing inside the window leaves an off-stop speed (557 or 559) about half the time. In cycle 1, any release within ±6 of a stop gave its exact gap.
- This happens at every stop, and touch drag is the main input on a mobile-first site.

This is not High because speed stays monotonic overall, the stop buttons still set exact gaps, keyboard use is now correct, and no task success criterion fails. It is a regression introduced by this fix, though, and no test covers drags.

Suggested fix: apply the direction rule only to keyboard input, and keep the plain nearest-stop snap (which holds steady) for the pointer. Radix runs the user's `onKeyDown` before its own key handler, so a ref is set before `onValueChange` fires:

```tsx
// SpeedSlider.tsx
const viaKeys = useRef(false);
<Slider.Root
  onKeyDown={() => { viaKeys.current = true; }}
  onPointerDown={() => { viaKeys.current = false; }}
  onValueChange={([p]) => {
    if (p !== undefined) onChange(positionToGapSnapped(p, SPEED_STOPS, viaKeys.current ? gap : undefined));
  }}
  …
```

`positionToGapSnapped` and its tests stay as they are. Add an e2e step: drag across the 90% stop in sub-pixel steps and assert that `aria-valuenow` never decreases, and that releasing within the window gives "90% of light speed".

### 🟢 Low

- **L-7** `scale.test.ts:87`: the file now ends with an extra blank line. Lint and format accept it, so this is cosmetic only.

## ✅ Positive Highlights

- The direction rule compares gaps instead of positions. This handles the rounded-thumb versus fractional-stop mismatch that the cycle-1 sketch would have missed (for example at 90%). The JSDoc explains why.
- The unit tests check the invariant ("one step away from every stop leaves it, in both directions"), not one example. They also cover "still snaps onto a stop ahead" and "never snaps back onto the stop being left".
- The e2e arrow-key test runs from the default page (the original reproduction), checks both directions with `aria-valuenow`, and also checks the 99% stop.
- The M-1 fix is one line in the existing derived-state sync block, not an effect. The e2e test uses the exact cycle-1 reproduction URL.
- L-5 and L-6 are fixed at the source: one `isValidAge` for input and decode, and one `MAX_DISTANCE_LY` for the validator and the message. Neither relies on duplicated text.

## Standards Compliance

Standards source: docs/CONSTITUTION.md (P-1…P-7), CLAUDE.md, web ESLint config (incl. i18next/no-literal-string), techspec.md

| Standard | Status |
|----------|--------|
| Project code conventions | ✅ |
| Lint (`npm run lint`) | ✅ exit 0 |
| Typecheck (`npm run check`) | ✅ 0 errors, 0 warnings (14 hints, pre-existing) |
| Unit tests (`npm test`) | ✅ 309/309 |
| E2E (`npx playwright test`) | ✅ 15/15 (360×740 Pixel 7) |
| P-1/P-2: physics only via `web/src/physics` | ✅ |
| P-3: text in en.json, numbers via Intl | ✅ (L-6 fixed: `{max}` via Intl) |
| P-4: URL state restored on load | ✅ (M-1 fixed) |
| P-7: gap stored, exact stops | ✅ buttons and keyboard. Pointer release within a window is not always exact (M-2) |
| Techspec: "Stops snap to their exact gap" | ⚠️ keyboard ✅, drag unstable (M-2) |
| Subtask 3.6 (`positionToGapSnapped`, `isValidDistance`) | ✅ |
| Success criterion "Every control is keyboard operable and labelled" | ✅ (H-1 fixed, L-4 labels cleaned up) |
| Success criterion "Stops set exact gaps; max is gap 1e-6" | ✅ |
| Task tests: E2E near-c, E2E no-new-history | ✅ present and passing, plus the arrow-key and Custom-restore tests |

## Recommendations

1. M-2: limit direction-aware snapping to keyboard input (ref set in `onKeyDown`, cleared in `onPointerDown`), and add a drag e2e test. This can be done before marking the task done or as the first item in task 4.0, at the caller's choice. It is not a scope change.
2. L-2 stays with task 4.0, as planned.

## Verdict

**APPROVED WITH OBSERVATIONS.** H-1 and M-1 are fixed with regression tests, four of the six Low items are fixed, and all checks pass. The only open item that matters is M-2. Direction-aware snapping now also runs on pointer drags, so the thumb oscillates inside each stop's snap window. It does not break a success criterion, but it is a visible regression on touch, and limiting the rule to keyboard input fixes it.
