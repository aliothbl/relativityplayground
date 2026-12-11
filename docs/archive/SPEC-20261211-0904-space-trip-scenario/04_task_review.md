# Review: Task 4.0 - Results card, relatable comparison and twin ages

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 04_task.md
**Review cycle:** 1/3
**Status:** APPROVED WITH OBSERVATIONS

## Summary

Commit `6ebcda5` (squash of the task 4.0 work) adds `ResultsCard`, `TwinAges` and `Avatar`, the pure `ageBucket` helper with its tests, and `comparisonText` in `labels.ts` with a new `labels.test.ts`. That test file also closes the task 2.0 "labels untested" Low. The commit also adds 10 messages to `en.json` and three e2e tests tagged `proxima`/`twin`. `SpaceTrip.tsx` now passes the destination and speed summary into the card, which settles 03 review L-2.

All four subtasks are done. Every number on the card comes from `computeTrip`, which calls `web/src/physics`, and is formatted through Intl. The comparison follows techspec § Data Models. The avatar buckets match techspec § Component Overview (< 13, < 30, < 60, ≥ 60). The four gates pass.

I found no Critical or High issues. Two Medium findings concern what the user sees:

- **M-1:** In twin mode the birthday count can contradict the ages shown next to it.
- **M-2:** At everyday speeds the new Difference row shows a wrong third significant digit. The cause is floating-point cancellation in `tripTimes` (in the physics module, which predates this task). This task is the first to display that value.

Gates run for this review:

| Gate | Result |
|---|---|
| `cd web && npm test` | 10 files, 322 tests passed |
| `npm run check` | 0 errors, 0 warnings (14 hints, already there) |
| `npm run lint` | exit 0 |
| `npx playwright test` | 19/19 passed. Fresh build and preview on port 4329; the dev server on 4400 was not touched |

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/components/space-trip/ResultsCard.tsx | ✅ OK | 0 (displays M-2) |
| web/src/components/space-trip/TwinAges.tsx | ⚠️ Issues | M-1 (display side), L-6 |
| web/src/components/space-trip/Avatar.tsx | ✅ OK | 0 |
| web/src/components/space-trip/SpaceTrip.tsx | ✅ OK | 0 |
| web/src/scenarios/space-trip/ages.ts / ages.test.ts | ✅ OK | 0 |
| web/src/scenarios/space-trip/labels.ts | ⚠️ Issues | L-1 |
| web/src/scenarios/space-trip/labels.test.ts | ✅ OK | 0 |
| web/src/scenarios/space-trip/compute.ts (not changed; consumed) | ⚠️ Issues | M-1 (source) |
| web/src/physics/special.ts + python/src/relativity_playground/special.py (not changed; consumed) | ⚠️ Issues | M-2 (source, predates this task) |
| web/src/i18n/en.json | ⚠️ Issues | L-1, L-2 |
| web/tests/space-trip.spec.ts | ✅ OK | L-3, L-4, L-5 |

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

No high findings.

### 🟡 Medium

**M-1: In twin mode the birthday count can contradict the ages shown next to it**
Source: `web/src/scenarios/space-trip/compute.ts:36-37`. Display: `TwinAges.tsx:7-8` and `labels.ts` `comparisonText`.

The comparison counts `floor(differenceS / year)`. The twin summary shows each age as completed years (`Math.floor`). On a round trip these two can disagree. Reproduced through `computeTrip` + `comparisonText`:

- Inputs: custom distance 4.0095 ly, 99%, round trip, ages 20/20.
- Ages: `{ traveler: 21.14, twin: 28.1 }`.
- Card shows **"You are 21, your twin is 28."** and also **"That's 6 birthdays you skipped."**

A visitor subtracts 28 − 21 = 7. The twin had 8 birthdays and the traveler had 1, so the traveler did skip 7. The "6" is the floor of 6.96 years. This happens whenever the fractional part of the traveler's age is larger than the twin's, which is common for short trips.

Suggested fix in `computeTrip`, which stays pure and testable. On round trips, count the birthday events:

```ts
const birthdays = s.roundTrip && result.ages
  ? (Math.floor(result.ages.twin) - s.ages.twin) - (Math.floor(result.ages.traveler) - s.ages.traveler)
  : Math.floor(years);
```

Starting ages are whole numbers (`isValidAge`), so this equals the number of birthdays the twin had minus the number the traveler had. Keep the `years >= 1` versus "behind" branch as it is. Add a `compute.test.ts` case with the 4.0095 ly input. This changes the techspec's TripResult wording ("Birthdays = floor(differenceS / JULIAN_YEAR)"), so log a `decision` and update techspec.md. It does not change any acceptance criterion.

**M-2: At everyday speeds the Difference row and the "behind" sentence show a wrong last digit (P-1)**
Source: `web/src/physics/special.ts:75-76` (`difference: earth - traveler`) and the same line in `python/src/relativity_playground/special.py:107`. This task makes it visible through `ResultsCard.tsx` (`result-difference`) and `comparisonText`.

`earth - traveler` subtracts two nearly equal numbers. When β² is about 1e-13 (the "fastest car" stop), most significant digits cancel. Reproduced with the car stop to the Moon:

- The page shows "0.292 microseconds" (Difference row and comparison).
- The stable value is 0.291 µs, a relative error of 1.5e-3.

P-1 requires exact formulas within 1e-9 relative. γ, Earth time and traveler time are fine, and so are the Parker and faster stops (error ≤ 1e-8).

Suggested fix, in both the TypeScript and Python modules plus a regenerated `test-vectors.json` (P-2). β = 1 − g is exact for g ∈ [0.5, 1]:

```ts
const beta = 1 - g;
const sqrtOneMinusB2 = Math.sqrt(oneMinusB2);
const difference = (earth * beta * beta) / (1 + sqrtOneMinusB2); // = earth·(1 − √(1−β²)), no cancellation
```

Add a vector for the car-to-Moon case. The bug predates task 4.0 and lives in the physics module, which is shared with the Python library. Where to fix it (this SPEC, a separate SPEC, or accept as is) is a scope decision for the user (R.6.2). This review does not make that decision.

### 🟢 Low

**L-1: Plural handled by hand, and the "one" message has no `{count}`**
`labels.ts` `comparisonText` and `en.json:47`.

`Intl.PluralRules(...).select(count) === "one"` picks a message that hard-codes "1 birthday". In locales where the CLDR category "one" also covers 21, 31, … (ru, uk, hr, lt, …), the sentence would print "1" for 21 birthdays. The planned pt/es locales are not affected for whole counts ≥ 1. Prefer Paraglide's plural variants (one message, `count: plural` selector), or at least put `{count}` in the "one" form.

**L-2: `avatar_label` is not pluralized**
`en.json:54`.

`"{who}, {age} years old"` reads "1 years old" for a traveler aged 1. This is reachable, because ages 0–150 are accepted. Use the same plural mechanism as L-1.

**L-3: No test asserts the Difference row**
`web/tests/space-trip.spec.ts:155-168`.

The new `result-difference` row is not checked by any unit or e2e test. Add `await expect(page.getByTestId("result-difference")).toHaveText("3.68 years")` to the proxima test.

**L-4: The "proxima" tag is on a Moon test**
`web/tests/space-trip.spec.ts:170`.

`proxima: a slow trip says how far the clock is behind…` loads `d=moon`. The tag puts it under the AC-1 verify grep, but the scenario is not Proxima. Optional: retitle it, for example `proxima/comparison (Moon): …`, or keep it and say why in a comment.

**L-5: Magic number in the e2e**
`web/tests/space-trip.spec.ts:161`.

`31_557_600` should be a named `JULIAN_YEAR_S` constant in the spec file, or imported from `src/physics` if Playwright's TS setup allows it.

**L-6: The avatar name is announced twice**
`TwinAges.tsx` figures.

Each `<svg role="img" aria-label="You (traveler), 21 years old">` is followed by a `<figcaption>` "You (traveler)", so screen readers read the name twice. Optional: add `aria-hidden` to the figcaption, or label the `<figure>` with `aria-labelledby` and mark the svg decorative. Task 6.0's axe pass will not flag this.

## ✅ Positive Highlights

- **Physics stays out of the UI (invariant).** Components only format `TripResult`. `Math.floor` for completed years is presentation, not physics.
- **Testable seams.** `ageBucket` is a pure function with boundary tests (12.9/13, 29.9/30, 59.9/60, plus a huge Andromeda age). `comparisonText` sits in `labels.ts`, where it is unit-tested, not in a component.
- **Robust e2e.** `data-seconds` lets the AC-1 test check the raw values (≈ 4.28 y and 0.60 y with `toBeCloseTo`) apart from unit auto-scaling, and still pins the visible text. `data-bucket` makes the avatar ageing testable without screenshots.
- **The twin test covers the whole story.** It checks the default 20/20, the summary sentence, the accessible avatar name, a child traveler against a grown twin near c, and a senior bucket.
- **Clean refactor.** `SpaceTrip.tsx` lost its unused imports, and the 03 L-2 split (slider readout = control value, card = trip context) is now clear.
- **Correct markup.** `<dl>` with `<div class="contents">` groups is valid. Every string comes from `en.json` (the i18next lint passes). Numbers go through `formatNumber`/`formatDuration` (P-3).

## Standards Compliance

Standards source: CLAUDE.md, docs/CONSTITUTION.md (P-1…P-7), the ESLint config (including `i18next/no-literal-string`), the SPEC invariants and techspec.md.

| Standard | Status |
|----------|--------|
| Project code conventions | ✅ |
| Lint / format | ✅ |
| Project language/runtime (TS strict, Astro check) | ✅ |
| Invariant: compute only through `web/src/physics/` | ✅ |
| P-1 exact results in displayed values | ⚠️ M-2 (source predates this task) |
| P-3 i18n strings + Intl numbers | ✅ (plural nits L-1/L-2) |
| UI / accessibility (roles, labels, headings) | ✅ (L-6 optional) |
| Tests (unit + e2e `proxima`, `twin`) | ✅ (L-3 gap) |

## Recommendations

1. Fix M-1 in `computeTrip` and add a unit case with 4.0095 ly at 99%, round trip.
2. Raise M-2 with the user for a scope decision (fix now in TS + Python + vectors, a new SPEC, or accept). Do not settle it on your own.
3. Add the Difference assertion (L-3). Then consider L-1/L-2, which share one fix (Paraglide plural variants).
4. L-4, L-5 and L-6 are optional cleanup.
5. Contract note, not a finding: AC-1 says the page "shows traveler ≈ 0.60 y", and the page shows "221 days" (= 0.604 y) because of the techspec's unit auto-scaling. The verify command passes, and the e2e checks the value through `data-seconds`. When ticking AC-1, confirm with the user that this reading is acceptable.

## Verdict

**APPROVED WITH OBSERVATIONS.** The task meets its requirements (AC-1 and AC-4 e2e pass) and all four gates are green. Before closing the SPEC, fix M-1 (small and local). M-2 needs a user scope decision because the root cause is in the shared physics module. The Low items are optional.
