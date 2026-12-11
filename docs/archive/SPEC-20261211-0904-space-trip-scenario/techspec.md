# Technical Specification: Space Trip scenario

**Spec:** SPEC-20261211-0904-space-trip-scenario · **Requirements:** this SPEC's `main.md` (no `prd.md`; pipeline "techspec + tasks", user 2026-12-11) + `docs/product-spec.md` § Phase 1 · **Mode:** autonomous

## Executive Summary

Space Trip is one React island on a new static page `/<locale>/space-trip/`. The island owns a small, serialisable `ScenarioState` (destination, speed as a gap, trip mode, ages). It mirrors that state into the URL query on every change and restores it on load (P-4). Every number comes from `web/src/physics` (`tripTimes`, `twinAges`, `lorentzFactor`). The UI only formats the results. Pure modules hold all logic (URL codec, slider scale, presets, result computation, duration formatting), so Vitest covers it without a DOM. Playwright covers the six acceptance criteria end to end at 360×740.

The speed slider is the hard part. It must reach 99.9999% of c by touch and still show everyday speeds. A two-segment logarithmic scale does this: log β below 50%, log gap above 50%. The state stores the gap, never β (P-7), so the exact `gap = 1e-6` survives the URL round-trip.

## System Architecture

### Component Overview

New, under `web/src/scenarios/space-trip/` (pure TS, no React):
- `presets.ts`: destination presets (id, distance in m, source note) and labelled speed stops.
- `scale.ts`: maps slider position ↔ speed (gap). Snaps to stops. Monotonic and invertible.
- `state.ts`: the `ScenarioState` type, defaults, validation, and `encodeState`/`decodeState` (URLSearchParams, `v=1`).
- `compute.ts`: `computeTrip(state)` turns `tripTimes`/`twinAges` results into display-ready numbers plus the "relatable" comparison.
- `duration.ts`: `formatDuration(seconds, locale)` picks a unit (s → min → h → days → years → thousand/million years) through `Intl.NumberFormat` (P-3).

New React components (`web/src/components/space-trip/`):
- `SpaceTrip.tsx` (the island, `client:load`): holds state, syncs the URL with `history.replaceState`, and renders the children.
- `DestinationPicker.tsx`: preset buttons (Radix ToggleGroup) plus a custom distance input and a unit select (ly/km).
- `SpeedSlider.tsx`: Radix Slider over 0…1000 positions, live % readout, stop buttons below.
- `TripModeToggle.tsx`: one-way / round trip (Radix ToggleGroup). Round trip reveals the age inputs.
- `LaunchView.tsx`: Launch button, a ship moving along an SVG track (Motion), and two `Clock`s counting up together.
- `Clock.tsx`: SVG dial plus a digital readout, labelled "Earth" or "Traveler".
- `ResultsCard.tsx`: Earth time, traveler time, difference, γ, and the comparison sentence. In twin mode it also shows `TwinAges`.
- `TwinAges.tsx` + `Avatar.tsx`: two simple SVG faces in four age buckets (child < 13, young < 30, adult < 60, senior ≥ 60).

New page `web/src/pages/[locale]/space-trip/index.astro` (Base layout + island). The home page heading links to it, and `home_intro` loses "coming soon".

Data flow: user input → `setState` → (a) `encodeState` → `history.replaceState`, (b) `computeTrip(state)` → ResultsCard. Launch only plays the animation; the results are already computed and are revealed when it ends (immediately with reduced motion).

## Implementation Design

### Main Interfaces

```ts
// state.ts
export type DestinationId = "moon" | "mars" | "sun" | "proxima" | "galactic-center" | "andromeda";
export interface ScenarioState {
  destination: { kind: "preset"; id: DestinationId } | { kind: "custom"; value: number; unit: "ly" | "km" };
  gap: number;                 // 1 − β, 1e-6 ≤ gap < 1 − 1e-9
  roundTrip: boolean;
  ages: { traveler: number; twin: number }; // years, used when roundTrip
}
export const DEFAULT_STATE: ScenarioState;            // Proxima, 50%, one way, 20/20
export function encodeState(s: ScenarioState): URLSearchParams;
export function decodeState(q: URLSearchParams): ScenarioState; // invalid → defaults per field
// scale.ts
export function positionToGap(pos: number): number;  // pos ∈ [0, 1000]
export function gapToPosition(gap: number): number;
// compute.ts
export function computeTrip(s: ScenarioState): TripResult;
```

### Data Models

- **URL query** (`v=1`): `d=<presetId>` or `d=custom&dist=<number>&unit=ly|km`; `g=<gap>` (shortest JS string, so `1e-6` and `0.01` survive exactly); `rt=1` for a round trip; `ta=<traveler age>&wa=<twin age>` only when `rt=1`. Unknown or invalid params fall back to the default for that field. An unknown `v` falls back to all defaults.
- **Distance presets** (metres from `constants.ts`; values as in the product spec and test vectors):

| id | distance | note |
|---|---|---|
| moon | 384,400 km | mean |
| mars | 225,000,000 km | average Earth–Mars distance (varies 55–401 million km) |
| sun | 1 au (149,597,870.7 km) | IAU |
| proxima | 4.24 ly | matches the reference cases |
| galactic-center | 26,000 ly | |
| andromeda | 2,537,000 ly | |

- **Speed stops** (by gap; β in brackets): fastest car 490 km/h (β ≈ 4.54e-7); Parker Solar Probe 192 km/s (β ≈ 6.40e-4); 50%; 90%; 99%; 99.99% (gap 1e-4). Plus the slider maximum 99.9999% (gap 1e-6).
- **Scale**: positions 0–500 map to log10 β from −7 to log10 0.5; positions 500–1000 map to log10 gap from log10 0.5 to −6. The two halves meet at β = 0.5. Position 0 is β = 1e-7 (about 108 km/h): a trip needs a speed above zero (assumption: the spec's "0%" means "slowest"). Stops snap to their exact gap.
- **TripResult**: `{ earthS, travelerS, differenceS, gamma, comparison: { kind: "birthdays", count } | { kind: "behind", seconds }, ages?: { traveler, twin } }`. Birthdays = `floor(differenceS / JULIAN_YEAR)` when ≥ 1, otherwise "your clock is <duration> behind".

### API Endpoints

None: static site, all computation in the browser.

## Integration Points

None external. Internal: `web/src/physics` (only computation source; invariant), Paraglide messages, Base layout.

## Testing Approach

### Unit Tests

Vitest, no DOM:
- `scale`: monotonic in position; `gapToPosition(positionToGap(p)) ≈ p`; position 1000 → gap 1e-6 exactly; each stop's gap round-trips; continuous at 500.
- `state`: encode→decode identity for presets, custom km/ly, gap 1e-6 and 0.5, round trip with ages; invalid inputs (negative distance, gap 0, gap > 1, age −1, garbage `d`) → defaults per field; `v=2` → all defaults.
- `compute`: Proxima 99% one way → Earth ≈ 4.28 y, traveler ≈ 0.60 y (matches `tripTimes`); twin round trip ages; birthdays vs "behind" branch.
- `duration`: unit choice at each boundary; "2.54 million years" via compact notation.

### Integration Tests

Not needed separately: the island composes the pure modules, and E2E covers the composition.

### E2E Tests

`web/tests/space-trip.spec.ts` (Pixel 7 at 360×740). Test titles contain the tags the acceptance criteria grep for: `proxima`, `near-c`, `url-state`, `twin`, `a11y` (`@axe-core/playwright`, no serious or critical violations), `reduced-motion` (`page.emulateMedia({ reducedMotion: "reduce" })`: results visible without waiting for the animation). Each test waits for hydration (`astro-island[ssr]` count 0).

## Development Sequencing

### Build Order

1. Pure modules (`presets`, `scale`, `state`, `duration`, `compute`) with unit tests: everything else depends on them.
2. Messages in `en.json` for all scenario text.
3. Island skeleton with state and URL sync, the page route and the home link.
4. Inputs: DestinationPicker, SpeedSlider, TripModeToggle and ages.
5. ResultsCard, TwinAges and Avatar.
6. LaunchView and Clock with Motion; reduced-motion path.
7. Playwright scenario tests and the axe pass; fix layout at 360 px.

### Technical Dependencies

New npm packages: `motion` (animation, per the product spec) and `@axe-core/playwright` (dev). Radix is already installed (`radix-ui`).

## Monitoring and Observability

None: static site, no backend. Analytics arrive in phase1-launch (cookieless). Errors from invalid URLs are handled by falling back to defaults, never thrown.

## Technical Considerations

### Key Decisions

- **Islands import Paraglide messages directly** and receive `locale` as a prop. This supersedes DEC-20261211-1338-islands-get-props for rich islands. Rationale: the island needs dozens of strings with parameters (ages, counts, durations), and functions cannot cross the Astro→island prop boundary. Paraglide tree-shakes per message, so the bundle cost is small. Trade-off: islands are no longer locale-agnostic; acceptable because the locale is a prop.
- **Gap-only state.** β is never stored, so the URL holds `g=1e-6` exactly (P-7).
- **`history.replaceState`, not `pushState`.** Slider drags must not flood the history. The URL is always current for sharing.
- **Results computed eagerly; Launch is presentation only.** Rejected: computing at the end of the animation, which would couple correctness to timing and break reduced motion.
- **Page `/<locale>/space-trip/`, not the home page.** Later scenarios get sibling routes; the home page links to each.

### Known Risks

- Enormous Earth times at low speed to Andromeda (≈ 10^13 years) → `formatDuration` uses compact notation; the clock face caps its sweep and the digital readout carries the value.
- Motion bundle size against the 2 s budget (P-6): import only `motion/react` `animate`/`motion` and lazy-start; measure in phase1-launch Lighthouse.
- Radix Slider step granularity: 1000 positions; stops are buttons, so exact values never depend on the drag precision.

### Standard Skills Compliance

- Project skills: `sdd-*` pipeline only; no UI-specific project skill. No user-level `frontend-design` skill installed.
- CONSTITUTION: P-1/P-2 (physics only via `web/src/physics`), P-3 (all text in `en.json`, numbers via Intl, lint rule enforces), P-4 (URL state), P-5 (no storage beyond the URL), P-6 (360 px, lazy animation), P-7 (gap).

### Relevant and Dependent Files

- `web/src/physics/{special,constants,index}.ts` (consumed)
- `web/src/layouts/Base.astro`, `web/src/pages/[locale]/index.astro`, `web/src/i18n/en.json` (modified)
- `web/src/scenarios/space-trip/*` (new), `web/src/components/space-trip/*` (new), `web/src/pages/[locale]/space-trip/index.astro` (new)
- `web/tests/space-trip.spec.ts` (new), `web/package.json` (motion, @axe-core/playwright)
