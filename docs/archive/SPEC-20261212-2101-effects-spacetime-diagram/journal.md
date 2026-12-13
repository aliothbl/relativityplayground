# Journal — SPEC-20261212-2101

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-13 08:17
**Where I am:** all 3 criteria [x] at 4031345. Feature doc web/scenarios.md updated (R.7). Closing.
**Next step:** close, PR, merge after CI, check production. Program next: site-donate (needs the donation accounts) or resume phase1-launch.
**Last decision:** end times in a legend under the SVG, not at the end points (round-trip worldlines end at the same event).
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | diagram.ts model + layout (d3-scale) + Vitest | done | 2026-12-13 08:06 |
| 2 | SpacetimeDiagram, DiagramExplain, Spacetime tab, see=diagram, messages | done | 2026-12-13 08:09 |
| 3 | e2e see-diagram / see-diagram-why (axe), screenshots of 4 edge cases | done | 2026-12-13 08:13 |

### Confirmed facts / Likely inferences / Open questions
- fact: Proxima 99% round trip → card and legend "8.57 years" / "1.21 years"; 8 Earth dots, 1 traveler dot.
- fact: end points equal twinAges exactly at every preset × speed stop (+ slider ends); ≤ 40 dots everywhere; light at 45° (dx/dy = 1 to 9 digits).
- fact: full suites green (vitest 1065, Playwright 119), lint + astro check clean.
- question: —

### Key user answers
- 08:03 chose this SPEC over site-donate ("Spacetime diagram (Recommended)")

### Failed attempts
- e2e `toBeVisible()` on the vertical Earth polyline fails (zero-width box); assert points instead.

### Files touched
- web/src/scenarios/effects/diagram{,.test}.ts, web/src/components/effects/{SpacetimeDiagram,DiagramExplain,SeeIt}.tsx, SpaceTrip.tsx, state.ts, en.json, tests/space-trip.spec.ts, package.json (d3-scale)

### Where I stopped
- closing

### Sessions (max 5 lines + 1 aggregate)
- 2026-12-13 08:02–08:17: activate → implement → verify → close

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

## 2026-12-13 08:16 — [completion] Implementation done, all gates green

Commit 4031345. Unit 1065/1065 (diagram 8), e2e 119/119 (space-trip incl. see-diagram + see-diagram-why with axe), lint and astro check clean. Feature doc web/scenarios updated (files, history, current state, gotcha). d3-scale 4.0.3 + @types/d3-scale added (product spec Libraries table).
⎿ commit 4031345+dirty · 1 file changed, 5 insertions(+), 1 deletion(-)
