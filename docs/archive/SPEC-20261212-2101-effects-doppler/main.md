# SPEC-20261212-2101: effects doppler

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-12 21:01
**Activated:** 2026-12-12 22:42
**Completed:** 2026-12-12 22:50
**Paused at:** —
**Final commit:** `48c9255`
**Keywords:** doppler, color, wavelength, ultraviolet, infrared, see-it, canvas, color-bar, reduced-motion, fps
**Features:** web/scenarios
**Branch:** feat/effects-doppler
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 3: Seeing Relativity. User, 2026-12-12 20:59: "Fase 3"
**Summary:** Doppler color view in Space Trip's "See it" panel: looking forward the stars turn blue and then ultraviolet ("invisible"), looking back they redden, with a wavelength-to-color bar.

## Goal

The second Phase 3 visual: what the traveler sees out of the window. Light from ahead is squeezed to shorter wavelengths and light from behind is stretched, so color becomes a speedometer.

## Scope

**IN:**
- A "Colors" tab in the "See it" panel: a window view with a Forward / Back toggle (Radix ToggleGroup, URL `look=fwd|back`). The stars are drawn with the color of their shifted peak wavelength from `observedWavelength` (θ = 0 forward, θ = π back).
- A color bar from 300 to 900 nm: the visible band (380–750 nm) drawn in color; ultraviolet and infrared drawn as hatched "invisible" zones. Markers show where the Sun-like star's peak light lands now (forward and back).
- When the peak leaves the visible band, the star is drawn as an outline labelled "ultraviolet — invisible to your eyes" (or "infrared").
- A one-sentence caption and a Why? drawer (three depths). The Curious depth explains the simplification: a real star's spectrum is wide, so some visible light remains even when its peak is ultraviolet.
- A pure wavelength → sRGB module (a standard piecewise approximation of the visible spectrum, with intensity falloff at the edges), with Vitest coverage.

**OUT:**
- Full blackbody spectra and brightness changes (searchlight effect)
- Star positions (aberration is its own SPEC)

## Invariants

- ALWAYS the shift reads the same `gap` as the slider (single state)
- NEVER a color drawn for a wavelength outside 380–750 nm (it is shown as invisible instead)
- ALWAYS information is not carried by color alone: the wavelength in nm and the band name are printed (WCAG 1.4.1)

## Implementation

`scenarios/effects/spectrum.ts` (wavelength → RGB, band classification) and `scenarios/effects/doppler.ts` (view model: shifted λ for a 500 nm Sun-like peak and a few reference stars, marker positions on the bar); `components/effects/DopplerView.tsx` draws on Canvas 2D with devicePixelRatio scaling and redraws only on state change.

### Data model

| Entity | Fields / change |
|---|---|
| `ScenarioState` | `look: "fwd" \| "back"` (URL `look`, default `fwd`) |

## Risks

- Peak-wavelength color is a simplification that can sound like "stars vanish" — mitigation: the Curious depth explains the wide spectrum; the label says "its brightest light is invisible", not "the star disappears".
- Wavelength-to-RGB approximations vary — mitigation: one documented formula; tests pin the band edges and a few known points (e.g. 450 nm reads blue, 650 nm reads red).

## Success signals

- Users toggle Forward / Back and move toward the slider's high end with the Colors tab open.

## Acceptance criteria

- [x] The Colors tab shows the window and the color bar; at 0% the Sun-like star peaks at 500 nm both ways; at 50% forward reads 289 nm (ultraviolet, invisible) and back reads 866 nm (infrared, invisible); `look=` round-trips (2026-12-12 22:49, commit `91365a3`, verify: exit 0) | verify: `cd web && npx playwright test space-trip --grep see-doppler`
- [x] wavelength → RGB and band classification: 380/750 nm edges, 450 nm blue-dominant, 650 nm red-dominant, outside the band classified ultraviolet/infrared (2026-12-12 22:50, commit `91365a3`, verify: exit 0) | verify: `cd web && npx vitest run src/scenarios/effects/spectrum src/scenarios/effects/doppler`
- [x] The visual has a one-sentence caption and a Why? drawer with three depths; axe reports no violations with the drawer open (2026-12-12 22:50, commit `91365a3`, verify: exit 0) | verify: `cd web && npx playwright test space-trip --grep see-doppler-why`
- [x] A slider drag redraws at ≥ 55 fps median under ×4 CPU throttling; reduced motion changes nothing visible but transitions (2026-12-12 22:50, commit `91365a3`, verify: exit 0) | verify: `cd web && npx playwright test fps --grep doppler`
