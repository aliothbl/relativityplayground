# Technical Specification: Spacetime Fabric — Real shape (milestone 1)

> Requirements: this SPEC's `main.md` (AC-n = acceptance criterion n) and `docs/spacetime-fabric-spec.md` § User experience 1–4. No prd.md. User decisions 2026-12-11 19:46 (journal): own scenario page; ship together with the Analogy view (so this page is deployed unlinked + `noindex`); 60 fps is manual evidence.

## Executive Summary

A new Astro page `/<locale>/spacetime-fabric/` hosts one React island (`SpacetimeFabric`, `client:load`) that owns a `FabricState`, mirrors it into the URL and renders the controls, the probe panel and either a lazily-loaded three.js scene (`FabricScene`, React.lazy, own chunk) or an SVG cross-section (`FabricCrossSection`). All numbers come from `web/src/physics/curvature` (P-1); everything else lives in pure modules under `src/scenarios/fabric/` with Vitest coverage, mirroring the Space Trip structure.

## System Architecture

### Component Overview

| Unit | Responsibility |
|---|---|
| `scenarios/fabric/presets.ts` | Earth, Sun, white dwarf (Sirius B: 1.018 M☉, 5,800 km), neutron star (1.4 M☉, 12 km), black hole (10 M☉, no radius) |
| `scenarios/fabric/state.ts` | `FabricState`, defaults, validation, URL codec `v=1` |
| `scenarios/fabric/view.ts` | body from state (collapse rule), view extent, compress-slider scale, exaggeration (auto + cap), mesh fill (radii → normalized depth + color), cross-section path |
| `scenarios/fabric/color.ts` | colorblind-safe ramp (viridis stops) over log clock deficit, legend endpoints |
| `scenarios/fabric/probe.ts` | probe values (rate, seconds lost/yr, escape speed, horizon distance) for a probe position |
| `scenarios/fabric/labels.ts` | Intl formatting helpers (distances, speeds, factors) |
| `components/fabric/SpacetimeFabric.tsx` | island root: state, URL sync, renderer choice (WebGL + no reduced motion → 3D), layout |
| `components/fabric/{ObjectPicker,CompressSlider,ExaggerationSlider,ProbePanel,Legend,FabricWhy}.tsx` | controls and readouts (Radix ToggleGroup/Slider/Dialog) |
| `components/fabric/FabricCrossSection.tsx` | SVG side view: well curve, object, horizon, probe; tap/drag to probe |
| `components/fabric/FabricScene.tsx` | three + @react-three/fiber + drei: square plane mesh (128 segments, adaptive 64/32), vertex colors, wire overlay, horizon disc + ring, probe marker, OrbitControls, tap-to-probe, bend animation |
| `components/Drawer.tsx` | Radix Dialog shell extracted from Space Trip's ExplainDrawer, reused by both |

## Implementation Design

### Main Interfaces

```ts
type FabricObject = { kind: "preset"; id: PresetId } | { kind: "custom"; mass: number; massUnit: "earth" | "sun" };
interface FabricState { object: FabricObject; radiusKm: number | null; exaggeration: number /* log10, 0–12 */; probe: { r: number /* 0–1 of extent */; angle: number /* rad */ } }
bodyOf(s): Body                      // radius null when preset black hole or radiusKm·1000 ≤ 9/8 r_s (collapse)
viewExtent(s): number                // 4 · max(R, 9/8 r_s) metres
autoExaggeration(body, extent): number; effectiveExaggeration(s): number   // capped so depth ≤ extent
fillMesh(radii, body, extent, k, out: { depth: Float32Array; color: Float32Array })   // uses physics curvatureGrid
probeValues(s): { rM, rate, lostPerYearS, escapeMS | null, horizonM | null, inside: boolean }
```

### Data Models

- `FabricState` as above. URL `v=1`: `o=<preset|custom>`, `rk=<km|bh>` (current radius; omitted = preset radius), `m`/`mu` (custom only), `x=<exaggeration exponent>` (omitted = auto), `p=<probe r fraction>`, `pa=<angle>`. Invalid fields fall back per field; unknown `v` → defaults (same contract as Space Trip).
- localStorage: none.

### API Endpoints

None (static site).

## Integration Points

- `web/src/physics` (curvature mirror, `curvatureGrid`) — sole number source.
- Paraglide `en.json` (`fabric_*` keys), `lib/format.ts`, Radix (`radix-ui`), three@0.187, @react-three/fiber@9, @react-three/drei@10 (lazy chunk only).
- `Base.astro` gains an optional `noindex` prop (user decision 2).

## Testing Approach

### Unit Tests

presets/state codec round-trips and fallbacks; collapse rule at 9/8 r_s; extent; compress scale monotonic and reaching the collapse; exaggeration auto/cap; mesh fill equals scalar physics; color ramp endpoints and monotonicity; probe values equal `web/src/physics` calls; label formatting.

### Integration Tests

Covered by Playwright against the built site.

### E2E Tests

`tests/fabric.spec.ts`, tags = AC names: `probe` (presets + custom numbers vs physics), `collapse` (compress past 9/8 r_s → black hole + horizon marked), `url-state`, `fallback` (reduced motion and WebGL disabled → SVG with the same probe values), `a11y` (axe light+dark, 360 px no h-scroll), `lazy` (three chunk not requested on `/en/` and `/en/space-trip/`; not requested on the fabric page in fallback mode), plus a WebGL smoke (canvas renders) skipped when WebGL is unavailable.

## Development Sequencing

### Build Order

1. Pure modules + unit tests (presets, state, view, color, probe, labels).
2. Page (noindex), island, controls, probe panel, SVG cross-section, URL sync, Why drawer (Drawer extraction), messages; e2e probe/collapse/url-state/fallback/a11y.
3. 3D scene (lazy), legend, tap-to-probe, bend animation, adaptive resolution; e2e lazy + WebGL smoke; bundle check.
4. Full pass: 360 px, dark theme, docs, features.

### Technical Dependencies

three, @react-three/fiber, @react-three/drei, @types/three (installed 2026-12-11).

## Monitoring and Observability

None beyond the existing site (no analytics, P-5). Adaptive resolution steps are exposed as `data-resolution` on the canvas wrapper for manual fps checks.

## Technical Considerations

### Key Decisions

- **Square plane, clamped radii.** A `PlaneGeometry`-style square grid looks like the familiar fabric; vertices inside a horizon are clamped to r_s, so the horizon reads as a flat dark disc (plus a ring) instead of holes.
- **Depth relative to the edge.** Shown depth = (z(r) − z(extent)) · k / extent, so the rim sits at 0 and the well goes down; `k` is a power of ten shown on screen ("depth shown × 10,000" / "true scale").
- **Exaggeration cap.** Effective k = min(user k, k that makes the depth equal to the extent), so compressing never produces a needle; the on-screen factor always shows the effective value.
- **Color by log deficit, normalized per scene.** Earth's slowdown spans 2e-10…7e-10; a log ramp normalized to the scene's min/max keeps a visible gradient everywhere, and the legend prints the real endpoint values.
- **Collapse by state, not by mutation.** `radiusKm` keeps the slider's value; `bodyOf` returns a black hole when it is ≤ 9/8 r_s, so dragging back re-inflates the star (AC-2, invariant "never a static star below 9/8 r_s").
- **Frame follows the object.** Extent = 4·max(R, 9/8 r_s), continuous through the collapse.
- **Renderer choice after hydration.** SSR renders the SVG; the 3D chunk is imported only when WebGL is available and reduced motion is off.
- **Unlisted until the Analogy view ships.** No home link, `noindex`; fabric-analogy-view links it and drops noindex (user decision 2).

### Known Risks

- 60 fps with 16k vertices: recompute only on state change, typed arrays, drei `PerformanceMonitor` → 128/64/32 segments, `AdaptiveDpr`. Manual measurement by the user (AC-7).
- Headless WebGL in CI: e2e defaults to the SVG path; the WebGL smoke test skips when no context.
- three chunk size (~600 kB min): lazy only; `lazy` e2e guards other pages.

### Standard Skills Compliance

CONSTITUTION P-1 (physics module only), P-3 (Paraglide + Intl; ESLint no-literal-string), P-4 (URL state), P-5 (no storage/tracking), P-6 (lazy heavy code); Space Trip conventions (pure modules + tests, replaceState, data-loaded).

### Relevant and Dependent Files

`web/src/physics/curvature.ts`, `web/src/layouts/Base.astro`, `web/src/components/space-trip/ExplainDrawer.tsx`, `web/src/lib/format.ts`, `web/src/i18n/en.json`, `web/tests/space-trip.spec.ts` (patterns), `docs/features/web/scenarios.md`.
