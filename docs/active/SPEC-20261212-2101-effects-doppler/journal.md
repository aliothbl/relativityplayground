# Journal — SPEC-20261212-2101

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-12 22:50
**Where I am:** all 4 criteria [x] at 91365a3. Feature doc web/scenarios.md updated (R.7). Closing.
**Next step:** close, PR, merge, check production; next SPEC effects-aberration.
**Last decision:** one star type (Sun-like, 500 nm) instead of "a few reference stars": hot/cool reference peaks (290/950 nm) would be invisible at rest and confuse.
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | spectrum.ts + doppler.ts + tests | done | 2026-12-12 22:50 |
| 2 | state look, messages, DopplerVisual, DopplerExplain, SeeIt tab | done | 2026-12-12 22:58 |
| 3 | e2e + fps, screenshots light/dark at 80% and 10% | done | 2026-12-12 23:08 |

### Confirmed facts / Likely inferences / Open questions
- fact: 50% → 289 nm ahead / 866 nm behind; car speed → 500 nm green both ways.
- fact: drag redraw median 59.9 fps at ×4 throttling; full suites green (vitest 1051, Playwright 112).
- inference: —
- question: —

### Key user answers
- 22:42 "Pode ser"

### Failed attempts
- colorName boundary at 500 nm made near-rest ahead/behind read cyan/green; moved cyan/green boundary to 495.
- Stale `astro preview` on 4329 served an old build to Playwright; killed it.
- Marker x equality at car speed failed by 5e-5 px (physically correct); test uses a tolerance.

### Files touched
web/src/scenarios/effects/{spectrum,doppler}(.test).ts, web/src/components/effects/{DopplerVisual,DopplerExplain,SeeIt}.tsx, dopplerText.ts, state.ts (+test), tour.ts, compute.ts, SpaceTrip.tsx, en.json, tests/{space-trip,fps}.spec.ts

### Where I stopped
Closing.

### Sessions (max 5 lines + 1 aggregate)
- 2026-12-12 22:42–23:10 implement + close

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-12 22:42 — [activation] SPEC activated (branch feat/effects-doppler, base main)

## 2026-12-12 22:50 — [note] verify: 4/4 criteria passed (commit `91365a3`)

- PASS: The Colors tab shows the window and the color bar; at 0% th…
- PASS: wavelength → RGB and band classification: 380/750 nm edges,…
- PASS: The visual has a one-sentence caption and a Why? drawer wit…
- PASS: A slider drag redraws at ≥ 55 fps median under ×4 CPU throt…

## 2026-12-12 22:50 — [decision] One star type in the window

⎿ commit 91365a3+dirty · 3 files changed, 34 insertions(+), 14 deletions(-)

## 2026-12-12 22:50 — [completion] Colors tab done

⎿ commit 91365a3+dirty · 3 files changed, 38 insertions(+), 14 deletions(-)
