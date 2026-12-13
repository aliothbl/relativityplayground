# Journal — SPEC-20261212-2101

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-13 08:15
**Where I am:** start — nothing done yet
**Next step:** <first concrete step>
**Last decision:** —
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | <phase> | pending | 2026-12-13 08:03 |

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

## 2026-12-13 08:03 — [activation] SPEC activated (branch feat/effects-spacetime-diagram, base main)

## 2026-12-13 08:15 — [decision] Units: seconds and light-seconds; tick ladder; labels in a legend

- Model in seconds / light-seconds (c = 1), so one code path draws the Moon (2.56 s) and Andromeda at car speed (36 trillion years) with light at 45°.
- Times come only from `tripTimes` (same call as the results card); traveler ticks are placed by fraction of proper time along the out/back legs, so end points equal `twinAges` exactly (unit-tested).
- Tick step: densest value of an ascending ladder (1 and 5 × 10ⁿ s below a second, clock units 1 s … 30 days, then 1, 5, 10, 50… years) that keeps ≤ 40 ticks on the Earth line; the traveler shares the step, so it always has fewer ticks. The step is named in the caption ("each dot marks 1 year…").
- Round trips end both worldlines at the same event, so the "Earth: …" / "Traveler: …" labels live in a legend under the SVG (formatDuration, identical strings to the card) instead of at the end points: no label overlap at any speed (the 99.9999% risk).
- Layout: one px-per-unit factor fits the trip (Earth at 25% of the width so both cone sides show); d3-scale linear scales. Light-cone polygon clipped to the plot; "light" label rotated along the right edge.
- Tab label "Spacetime" with a "Curious" badge, last tab.
⎿ commit b2eb448+dirty · 9 files changed, 269 insertions(+), 66 deletions(-)

## 2026-12-13 08:15 — [attempt] Playwright: vertical Earth line reported hidden

A vertical polyline has a zero-width bounding box, so `toBeVisible()` fails on it. The e2e now asserts the SVG is visible and each line/cone has drawn points. Screenshots of four edge cases (Proxima 99% round trip, Proxima 50% one way, Moon 99.9999% dark mode, Andromeda at car speed) checked by eye in tmp/.
⎿ commit b2eb448+dirty · 9 files changed, 269 insertions(+), 66 deletions(-)

## 2026-12-13 08:15 — [note] verify: 3/3 criteria passed (commit `b2eb448`)

- PASS: The Diagram tab shows both worldlines and the light cone; t…
- PASS: Pure diagram model: light at 45°, end points equal `twinAge…
- PASS: The visual has a one-sentence caption and a Why? drawer wit…
