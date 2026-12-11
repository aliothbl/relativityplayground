# Feature: web/scenarios

**Keywords:** space-trip, scenario, slider, log-scale, url-state, twin, avatar, launch, motion, clocks, reduced-motion, axe, a11y
**Main files:**
  - web/src/scenarios/space-trip/{presets,scale,state,duration,compute,labels,ages,launch}.ts
  - web/src/components/space-trip/{SpaceTrip,DestinationPicker,SpeedSlider,TripModeToggle,ResultsCard,TwinAges,Avatar,LaunchView,Clock}.tsx
  - web/src/pages/[locale]/space-trip/index.astro
  - web/tests/space-trip.spec.ts
**Summary:** Interactive scenarios. Phase 1 ships Space Trip at `/<locale>/space-trip/`: pick a destination and a speed (up to 99.9999% of c), see Earth vs traveler time, γ, a relatable comparison and, on round trips, both twins' ages with aged avatars; Launch animates two clocks.

## Specs for this feature
### Completed
- SPEC-20261211-0904-space-trip-scenario | 2026-12-11 | `431c58a` | Space Trip scenario (Phase 1)
- SPEC-20261211-1715-space-trip-ship-turnaround | 2026-12-11 | `8848088` | Ship turns at the destination on round trips
- SPEC-20261211-0904-space-trip-explain-tour | 2026-12-11 | `1674682` | Why? drawer, 5-step tour, fun facts
### Planned (future/)

## Current state
One React island (`SpaceTrip.tsx`, `client:load`, gets `locale` as a prop) owns `ScenarioState` `{ destination: preset|custom{value, unit ly|km}, gap, roundTrip, ages{traveler, twin} }` and mirrors it into the URL with `history.replaceState` (never pushState). All logic lives in pure modules under `src/scenarios/space-trip/` with Vitest coverage; every number comes from `src/physics` (P-1/P-2).
- **URL codec** (`state.ts`, `v=1`): `d=<preset>` or `d=custom&dist=&unit=ly|km`, `g=<gap>`, `rt=1`, `ta=`/`wa=` (whole years 0–150). Invalid fields fall back per field; an unknown `v` falls back to all defaults. Custom distance capped at 1e11 ly (`MAX_DISTANCE_M`) so every trip stays finite. Speed is stored only as gap = 1 − β (P-7); `1e-6` round-trips exactly.
- **Slider** (`scale.ts`): 1000 positions, two log segments — log β from 1e-7 to 0.5 for 0–500, log gap from 0.5 to 1e-6 for 500–1000. `positionToGapSnapped(position, stops, fromGap?)` snaps within 6 positions of a labelled stop; with `fromGap` (keyboard steps only) it only snaps to stops strictly beyond the current gap in the direction of the move. Stop buttons set exact gaps: car 490 km/h, Parker 192 km/s, 50/90/99/99.99%.
- **Results** (`compute.ts` → `ResultsCard`): destination, speed, Earth time, traveler time, difference, γ (7 significant digits), comparison. Birthdays: one way = floor(difference in Julian years); round trip = floor(twin age) − floor(traveler age), so the sentence always matches the ages shown. Under one birthday: "your clock is <duration> behind". Durations via `formatDuration` (Intl unit style, 3 significant digits, compact long notation from 10,000 years, cached formatters; 0 reads "0 seconds"). Speeds below 1% keep 3 significant digits (`formatPercent`).
- **Twin mode**: ages default 20; `Avatar` SVG in four buckets (child < 13, young < 30, adult < 60, senior ≥ 60).
- **Launch** (`LaunchView`): presentation only — results are always visible and update live. Motion is imported on the first Launch (own lazy chunk, P-6); the Earth hand makes 3 turns in 3 s and the traveler's 3/γ; the ship goes out (and back on round trips, turning at the destination so it always flies nose first — `shipHeading`). Reduced motion, a failed chunk load or a superseded launch all land on the end state.
- **Why? drawer** (`ExplainDrawer`, Radix Dialog + Tabs: focus trap, Esc closes, focus returns to the trigger): Simple (one sentence with the card's numbers), Curious (`LightClock` SVG, why nobody on board feels it, constant-speed/instant-turn assumption), Math (`MathSteps`). `explain.ts` builds the TeX from the *same* formatters as the card (`formatGamma`, `formatDuration`, `formatBeta` with 10 significant digits, `distanceParts`: ly from 0.01 ly, else km), escapes Intl text for `\text{}` (`texText`) and stacks each equation in `aligned` lines so it fits 360 px. KaTeX (`katex.ts` → `loadKatex()`) is fetched when the drawer opens: JS by dynamic import, CSS by `katex.min.css?url` attached as a `<link>` at runtime. Equation rows are focusable groups (axe scrollable-region-focusable).
- **Tour** (`Tour.tsx` + `tour.ts`): offered on a first visit (card "Start here" / "No thanks"), 5 steps that set the scenario — Mars at Parker speed → Proxima 50% → 99% → round trip (21 vs 28) → "your turn" (keeps the current scenario, button "Try your own"). Finishing, closing or dismissing writes `localStorage.tourDone = "true"` (read after hydration, storage failures tolerated); afterwards a small "Start here" button reopens it.
- **Fun facts** (`FunFacts`): ISS (~0.005 s per 6 months) and cosmic-ray muons, each linked to its Wikipedia source.
- **Tests**: Playwright tags match the acceptance criteria — `proxima`, `near-c`, `url-state`, `twin`, `a11y` (@axe-core/playwright, light + dark, zero serious/critical, no horizontal scroll at 360 px), `reduced-motion`; plus `launch` and `results`. `explain.spec.ts`: `math-matches` (4 scenarios, compares the KaTeX `annotation` TeX to the card), `keyboard`, `lazy` (no KaTeX request or HTML reference before opening), drawer a11y in light + dark. `tour.spec.ts`: full 5-step run, dismissal and mid-tour close survive reload.

## Active architectural decisions
- DEC-20261211-1510-gap-only-state [active] (SPEC-20261211-0904-space-trip-scenario) — the scenario stores speed only as gap (1 − β); the URL carries the shortest JS string of it.
- DEC-20261211-1510-replace-state [active] (SPEC-20261211-0904-space-trip-scenario) — URL sync with `history.replaceState`: shareable at every moment without flooding history.
- DEC-20261211-1510-islands-import-messages [active] (SPEC-20261211-0904-space-trip-scenario) — rich islands import Paraglide `m` and receive `locale` as a prop; supersedes DEC-20261211-1338-islands-get-props for islands that need parametrised strings.
- DEC-20261211-1637-launch-presentation-only [active] (SPEC-20261211-0904-space-trip-scenario) — results never wait for the animation (shared URLs show results without pressing Launch).
- DEC-20261211-1925-katex-runtime-css [active] (SPEC-20261211-0904-space-trip-explain-tour) — KaTeX CSS is loaded via `?url` + runtime `<link>`, never a CSS import, so it stays out of the page head.

## Alternatives considered and rejected
- SPEC-20261211-0904-space-trip-explain-tour | `import("katex/dist/katex.min.css")` inside the lazy loader — rejected at 2026-12-11 19:21. Astro hoists CSS from an island's dynamic imports into the page `<head>`, so KaTeX CSS loaded on every visit.
- SPEC-20261211-0904-space-trip-scenario | Revealing results only when the Launch animation ends — rejected at 2026-12-11 16:37. A shared URL must show its results at once (P-4), and correctness must not depend on presentation timing.
- SPEC-20261211-0904-space-trip-scenario | Position-based direction check for stop snapping — rejected at 2026-12-11 16:11. Stops sit at fractional positions while the thumb is rounded, so the stop still counted as "ahead" and the thumb stuck; compare gaps instead.

## Gotchas
- SPEC-20261211-0904-space-trip-scenario | Snapping on every slider change made arrow keys stick at stops; applying the direction rule to drags made the thumb flicker (2026-12-11 16:20) — directional snapping only after a key press (ref set onKeyDown, cleared onPointerDown).
- SPEC-20261211-0904-space-trip-scenario | The Difference row is off in the last digit at everyday speeds (earth − traveler cancellation in `src/physics`) (2026-12-11 16:40) — fixed by SPEC-20261211-1530-lib-precision-low-speed (stable difference formula, 2026-12-11 19:06).
- SPEC-20261211-0904-space-trip-scenario | ESLint i18next/no-literal-string flags Intl option strings inside JSX (2026-12-11 16:08) — build formatters in `.ts` helpers (`labels.ts`).
- SPEC-20261211-0904-space-trip-scenario | A fresh git worktree compiles Paraglide with zero messages (2026-12-11 16:16) — copy `web/project.inlang/{cache,.gitignore}` from the main checkout.
- SPEC-20261211-0904-space-trip-explain-tour | Astro puts CSS reached through an island's dynamic `import()` into the page head (2026-12-11 19:21) — import lazily-needed CSS with `?url` and attach a `<link>` at runtime; the `lazy` e2e test guards it.
- SPEC-20261211-0904-space-trip-explain-tour | One-line KaTeX equations overflowed a 360 px drawer (2026-12-11 19:24) — stack steps with `\begin{aligned}`.
