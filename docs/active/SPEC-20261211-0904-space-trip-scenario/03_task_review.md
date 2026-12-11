# Review: Task 03 - Inputs: destination, speed slider with stops, trip mode and ages

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 03_task.md
**Review cycle:** 1/3
**Status:** CHANGES REQUESTED

## Summary

Commit b4c8839 adds `DestinationPicker`, `SpeedSlider` and `TripModeToggle`, wires them into the `SpaceTrip` island, adds a γ row to the summary, adds 17 messages to `en.json`, and adds four e2e tests (near-c, no-new-history, typed custom distance, round-trip URL restores the inputs). Lint, typecheck, unit tests and the Playwright suite all pass.

The components are small and typed. All text comes from Paraglide, and every number goes through Intl. Subtask 3.6 is met: the slider calls `positionToGapSnapped(p, SPEED_STOPS)` and the custom distance calls `isValidDistance(v, unit)`. The task 2.0 observations (M-1 low-speed percent, M-3 reload assertions) are also fixed.

One defect blocks approval. Stop snapping traps the slider's arrow keys at every labelled stop, and the default speed (50%) is a stop. A keyboard user who presses ArrowLeft or ArrowRight on the slider sees nothing happen. This breaks the success criterion "Every control is keyboard operable", and no test covers it. I reproduced it against the built site (details in H-1).

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/components/space-trip/SpeedSlider.tsx | ❌ Blocking | 3 (High H-1, Low L-1, L-2) |
| web/src/components/space-trip/DestinationPicker.tsx | ⚠️ Issues | 2 (Medium M-1, Low L-3) |
| web/src/components/space-trip/TripModeToggle.tsx | ✅ OK | 2 (Low L-4, L-5) |
| web/src/components/space-trip/SpaceTrip.tsx | ✅ OK | 1 (Low L-2) |
| web/src/i18n/en.json | ✅ OK | 1 (Low L-6) |
| web/tests/space-trip.spec.ts | ⚠️ Issues | 1 (part of H-1: missing arrow-key test) |

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

**H-1: Arrow keys cannot move the slider off a labelled stop, and the default speed is a stop**
`web/src/components/space-trip/SpeedSlider.tsx:24,34-36`; `web/src/scenarios/space-trip/scale.ts:36-46`

The thumb value is `Math.round(gapToPosition(gap))`. An arrow key asks Radix for position ±1. That position is within `SNAP_RADIUS = 6` of the stop the slider is on, so `positionToGapSnapped` returns the same stop gap. The position is recomputed to the same value, and the thumb never moves. I checked this with Playwright against `astro preview` (`aria-valuenow` / readout after each key):

- Default state: ArrowRight, ArrowRight, ArrowLeft and ArrowUp all stay at `500` / "50% of light speed".
- After PageUp (510), ArrowLeft goes 509 → 508 → 507, then jumps back to 500, and the slider is stuck again.
- At the 99% stop: ArrowRight, ArrowRight and ArrowLeft all stay at `649` / "99% of light speed".

So arrow keys, the main keyboard interaction for a slider (WAI-ARIA slider pattern), do nothing on page load, and they get captured again whenever the thumb comes within 6 positions of any stop. Home, End, PageUp/PageDown and the stop buttons still work, so the control is not completely unusable. It still fails the task's success criterion "Every control is keyboard operable". The near-c test only uses End and Home, so it does not catch this. Pointer drags are not affected: Radix computes the value from the pointer's absolute position, so a drag passes through the snap zone.

Suggested fix: make snapping depend on direction. Snap only to a stop that lies ahead of the movement, never back to the stop the thumb is leaving. This keeps 3.6 (`positionToGapSnapped` stays the only path) and fixes keyboard and drag alike.

```ts
// scale.ts
export function positionToGapSnapped(
  position: number,
  stops: ReadonlyArray<{ gap: number }>,
  from?: number, // current position; when given, only stops strictly ahead of the move snap
): number {
  let best: { gap: number; dist: number } | undefined;
  for (const s of stops) {
    const sp = gapToPosition(s.gap);
    const dist = Math.abs(sp - position);
    const ahead = from === undefined || (position > from ? sp > from : sp < from);
    if (ahead && dist <= SNAP_RADIUS && (!best || dist < best.dist)) best = { gap: s.gap, dist };
  }
  return best ? best.gap : positionToGap(position);
}

// SpeedSlider.tsx
onValueChange={([p]) => {
  if (p !== undefined) onChange(positionToGapSnapped(p, SPEED_STOPS, position));
}}
```

Another option is to snap only on pointer input and use `positionToGap` for keys. The direction-aware version keeps one code path.

Add unit cases to `scale.test.ts` ("from a stop, ±1 leaves the stop"; "approaching a stop from outside still snaps"). Add an e2e step to the near-c test: open the default page, focus the thumb, press ArrowRight, and expect the readout to differ from "50% of light speed".

### 🟡 Medium

**M-1: Re-selecting "Custom" after loading a custom URL restores 10 ly instead of the loaded distance**
`web/src/components/space-trip/DestinationPicker.tsx:33-44,46-53`

`lastCustom` is initialised once from the first render's `value`. The server renders `DEFAULT_STATE` (Proxima), so `lastCustom` is `DEFAULT_CUSTOM` (10 ly). After hydration, the URL decode passes the real custom value. The `seen !== value` block updates `text` and `unit` but not `lastCustom`. Reproduced: open `?v=1&d=custom&dist=12&unit=km&g=0.5`, click Moon, then click Custom, and the summary shows "10 light-years" instead of "12 km". The URL is never wrong. The user just loses the distance from the shared link after one click away and back.

Suggested fix: in the sync block, also do `if (value.kind === "custom") setLastCustom(value);`. Then `selectGroup` can use `lastCustom` directly. Add the same steps to the custom-distance e2e test.

### 🟢 Low

- **L-1** `SpeedSlider.tsx:31-33` + `:51`: the readout is `aria-live="polite"`, and the thumb also has `aria-valuetext={readout}`. While the slider is used, screen readers announce the value from the thumb and then again from the live region, and during a drag the live region fires on every step. Drop `aria-live` (the focused thumb already speaks its value text), or move it to a region that only updates on stop-button clicks.
- **L-2** `SpeedSlider.tsx:31-33`, `SpaceTrip.tsx:51-53`: the speed now appears twice (the slider readout and the `summary-speed` row). This is harmless now. When task 4.0 builds the results card, decide which one stays, so the screen does not repeat itself at 360 px.
- **L-3** `DestinationPicker.tsx:117`: when the typed text is invalid, changing the unit updates the local `unit` (`setUnit(u)` before validation), but the state keeps the old unit. The select then shows "km" while the summary still shows the ly value. The field is flagged invalid, so the mismatch is visible, but `setUnit` could move below the `ok` check, or the summary could follow the select only once the value is valid.
- **L-4** `TripModeToggle.tsx:43-49`: the `<legend>` and the ToggleGroup's `aria-label` are the same string ("Trip"), so the group name is read twice. `DestinationPicker` has the same pattern with near-duplicate text ("Destination" / "Choose a destination"). The fieldset legend is enough. Drop the `aria-label`, or point it at the legend with `aria-labelledby`.
- **L-5** `TripModeToggle.tsx:32-33,40`: the input has `step="1"`, but `isValidAge` accepts fractions, so typing `8.5` is applied and encoded as `ta=8.5`. This is harmless, but if ages are whole years, add `Number.isInteger` to `isValidAge`. It already covers decode as well.
- **L-6** `en.json` `custom_distance_invalid`: "up to 100 billion light-years" repeats `MAX_DISTANCE_M` (1e11 ly) as text. If the limit changes, the message becomes wrong silently. Consider a `{max}` parameter formatted with Intl from the constant (P-3: numbers through Intl).

## ✅ Positive Highlights

- Subtask 3.6 is met: one snapping path (`positionToGapSnapped`) and one distance validator (`isValidDistance`) are shared with URL decoding, so invalid custom input never reaches the state or the URL. The e2e test shows the `-3` case is flagged with `role="alert"` and is not applied.
- The local-text-plus-sync pattern in both inputs means that `"1."` and `""` can be typed without the field bouncing back. The derived-state-during-render pattern is the React-recommended way to do it, not an effect.
- The stop buttons set exact gaps, and `aria-pressed` relies on exact equality. That is safe because the gap round-trips through the URL as the shortest JS string (the round-trip URL test checks `stop-ninety-nine` is pressed).
- The near-c test reads γ from the shared `python/test-vectors.json` instead of a hard-coded number, which ties the UI to the P-2 reference. It also checks `g=0.000001` exactly in the URL (P-7).
- The no-new-history test changes four different inputs and asserts the full canonical query string, which is stronger than asked.
- The task 2.0 M-1 fix (`formatPercent` with significant digits below 1%) is in place and has a regression test (car link).

## Standards Compliance

Standards source: docs/CONSTITUTION.md (P-1…P-7), CLAUDE.md, web ESLint config (incl. i18next/no-literal-string), techspec.md

| Standard | Status |
|----------|--------|
| Project code conventions | ✅ |
| Lint (`npm run lint`) | ✅ exit 0 |
| Typecheck (`npm run check`) | ✅ 0 errors, 0 warnings (14 hints, pre-existing) |
| Unit tests (`npm test`) | ✅ 304/304 |
| E2E (`npx playwright test`) | ✅ 13/13 (360×740 Pixel 7) |
| P-1/P-2: physics only via `web/src/physics` | ✅ (γ from `computeTrip`) |
| P-3: text in en.json, numbers via Intl | ✅ (L-6 minor) |
| P-4: URL state restored on load | ✅ (M-1 is in-session memory, not URL) |
| P-7: gap stored, exact stops | ✅ |
| Techspec: Radix ToggleGroup/Slider 0–1000, stop buttons, ly/km select | ✅ |
| Subtask 3.6 (`positionToGapSnapped`, `isValidDistance`) | ✅ |
| Success criterion "Every control is keyboard operable and labelled" | ❌ slider arrow keys stuck at stops (H-1); labels ✅ |
| Success criterion "Stops set exact gaps; max is gap 1e-6" | ✅ |
| Task tests: E2E near-c, E2E no-new-history | ✅ present and passing (near-c lacks an arrow-key step, H-1) |

## Recommendations

1. H-1: make snapping direction-aware (or pointer-only), and add unit and e2e coverage for arrow keys from a stop.
2. M-1: refresh `lastCustom` when the destination prop changes to a custom value, and extend the e2e test.
3. The Low items are optional. Doing L-1 and L-4 now saves work in the task 6.0 accessibility pass. L-2 belongs with task 4.0.

## Verdict

**CHANGES REQUESTED.** The inputs match the techspec, subtask 3.6 is met, and all checks pass. However, H-1 breaks one of this task's own success criteria: on page load the speed slider ignores arrow keys, and it gets stuck again at every labelled stop. The fix is small and local (scale.ts and one call site) and needs a regression test. Fix H-1 and M-1, then request review cycle 2.
