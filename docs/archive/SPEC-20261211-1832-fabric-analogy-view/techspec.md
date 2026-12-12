# Techspec — SPEC-20261211-1832-fabric-analogy-view

Requirements: this SPEC's `main.md`; source `docs/spacetime-fabric-spec.md` § User experience 5, Physics (Analogy view), Milestone 2. Builds on the merged Real-shape page (`docs/features/web/scenarios.md` § Spacetime Fabric).

## Architecture
- Pure module `web/src/scenarios/fabric/analogy.ts` (presentation, not physics — main.md Implementation):
  - `AnalogyObject {weight: 1|2|3, x, y}` in plane units (plane = [−1, 1]², same box as the Real view).
  - `potential(x, y, objects)` = Σ wᵢ / √(rᵢ² + ε²), ε = 0.25; `depthGrid(objects, segments, reuse?)` → Float32 positions (y = −k·potential, shifted so the flattest corner is 0) + normalized depth 0–1 for shading; k fixed (0.07) and the whole sheet scaled down only if the deepest point would exceed 1 (stacked objects).
  - `addObject` (≤ 3, placed at the first free spot of a fixed list), `removeObject`, `moveObject` (clamped to [−0.9, 0.9]), `setWeight`.
- State (`state.ts`): `FabricState` + `view: "real" | "analogy"` + `analogy: AnalogyObject[]` (1–3; default 2 objects: heavy at (−0.3, 0), light at (0.45, 0.15)). URL stays `v=1` (additive, old links keep working): `view=analogy` (absent = real), `a=w,x,y;w,x,y` (2 decimals); invalid → defaults per field.
- Island `SpacetimeFabric`: a `ViewToggle` (Radix ToggleGroup, "Real shape" / "Analogy"). Analogy hides compress, exaggeration, probe panel and the clock-rate legend (no physical numbers on a picture) and shows `AnalogyControls` (object list: weight toggle, remove, add; each list item moves its object with arrow keys) plus the reason Real shape shows one object.
- Renderers, same choice as Real (SVG first; lazy 3D when WebGL and no reduced motion):
  - SVG `AnalogyMap`: top-down 32×32 shaded cells + draggable circles (pointer events), role=img + described objects.
  - 3D: `FabricScene` gets a `mode`; analogy draws `AnalogySheet` (same writeAttribute/dispose pattern, neutral slate material + square wire grid) and spheres sitting in their wells; dragging a sphere raycasts onto y = 0 and disables OrbitControls while dragging.
- Invariant (main.md): a persistent "Analogy — a picture, not real geometry" badge over the scene in analogy mode (both renderers), and the scene's aria-label says analogy.
- Launch (main.md IN): home page links Spacetime Fabric; the page drops `noindex`; the `noindex` e2e becomes a `launch` test.
- Why? drawer: the existing "Where the rubber sheet misleads" section stays; add "The Analogy view" section (what the sheet shows, why Real shape has one object).

## Tests
- Vitest: potential symmetry (mirror/rotation), softening (finite at the centre, = w/ε), superposition, depth ≤ 1, ops limits, URL round trip + fallbacks.
- Playwright `fabric-analogy.spec.ts`: `analogy` (add to 3, drag in SVG and 3D, wells overlap = depth between two objects deeper than either alone, remove), `view-toggle` (switch, URL restore, Real keeps its object), a11y light/dark at 360 px in analogy, `launch` (home link, no noindex).

## Decisions / assumptions (autonomous mode)
- Relative weights 1/2/3 instead of real masses: real ratios (Sun/Earth = 333,000) would make lighter wells invisible; the analogy is not to scale anyway.
- Fixed k instead of the exaggeration slider: the analogy has no physical scale to exaggerate.
- Neutral color, no clock-rate legend: color means clock rate only where it is computed (Real view).
- Spinning objects (Kerr) stay out of scope (open question left for a future SPEC).
