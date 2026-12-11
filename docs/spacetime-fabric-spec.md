# Spacetime Fabric — Feature Spec

Dec 11, 2026 · @Alioth

> Source of program `docs/programs/spacetime-fabric.md` (pasted by the user 2026-12-11 18:30, verbatim). SPEC drafts in `docs/future/SPEC-20261211-1832-*`.

## Overview

Spacetime Fabric is a standalone scenario for Relativity Playground: a 3D grid you can rotate and zoom, where you drop an object, set its mass and size, and watch the grid sink into a gravity well backed by real numbers. It is a separate add-on to the main spec and changes nothing already built; it only reuses the existing gravity formulas (Schwarzschild clock rate) and the shared layout, "Why?" drawer, i18n and share-by-URL patterns.

**Goal.** Give people the famous "bent spacetime" picture, then show honestly what it gets right and wrong, with time dilation visible on the same picture.

**Out of scope.** Ray-traced black hole images, full numerical relativity, multiple interacting bodies in exact general relativity.

## User experience

One screen: the 3D grid fills the top, controls sit below it on phones and to the side on desktop.

1. **Pick an object.** Presets: Earth, Sun, white dwarf, neutron star, black hole of 10 solar masses. Or custom mass and radius, in Earth or Sun masses and km.
2. **Watch the grid bend.** The well forms with a short animation. Drag to rotate, pinch or scroll to zoom.
3. **Compress it.** A slider shrinks the radius while the mass stays the same. The well deepens, and when the radius passes the Schwarzschild radius the object turns into a black hole with its event horizon marked.
4. **Probe a point.** Drag a probe across the grid. It shows clock rate, seconds lost per year compared with far away, escape speed, and distance to the event horizon.
5. **Switch views.** *Analogy* is the classic rubber sheet, with up to 3 objects so users see wells overlap. *Real shape* draws the true curved geometry of space around one object (Flamm's paraboloid).

**Honest scale.** Earth's real curvature is invisible at this size (its Schwarzschild radius is about 9 mm), so an exaggeration slider shows the factor on screen, for example "depth shown × 10 billion".

**Time as color.** The grid is colored by clock rate, from normal far away to strongly slowed near the object, with a legend.

**Light and orbits (stretch goal).** Launch a light ray or a marble past the object and watch it bend or orbit, with the bending angle shown.

**The caveat, said out loud.** The "Why?" drawer explains where the rubber sheet misleads. It uses gravity to explain gravity: the ball sinks only because something pulls it down. It also shows only space bending, while everyday gravity, like an apple falling, comes mostly from time running slower closer to the ground. That is why the grid shows time as color.

**Fallback.** Devices without WebGL, or users with reduced motion turned on, get a 2D side-view cross-section of the same well drawn in SVG, with the same probe and numbers.

## Physics

The *Real shape* view is exact general relativity for one non-rotating spherical object (Schwarzschild solution); the *Analogy* view is a visual aid only and is labelled as such.

**Real shape, outside the object.** The equatorial slice of space is Flamm's paraboloid: z is the surface height at distance r, with r\_s = 2GM / c².

```latex
z(r) = 2\sqrt{r_s\,(r - r_s)} \qquad r \ge R
```

**Real shape, inside the object.** For a uniform-density object of radius R, the inside is a spherical cap that joins the outside smoothly at R:

```latex
z(r) = C - \sqrt{a^2 - r^2} \qquad a = \sqrt{R^3 / r_s} \qquad r < R
```

**Clock rate (grid color and probe).** Outside uses the same formula as the main app's gravity scenario; inside uses the interior Schwarzschild solution:

```latex
\frac{d\tau}{dt} = \sqrt{1-\frac{r_s}{r}} \;\; (r \ge R) \qquad \frac{d\tau}{dt} = \tfrac{3}{2}\sqrt{1-\frac{r_s}{R}} - \tfrac{1}{2}\sqrt{1-\frac{r_s r^2}{R^3}} \;\; (r < R)
```

**Other probe values.** Escape speed is c × √(r\_s / r). Light bending for a ray passing at distance b is 2 r\_s / b radians.

**Compress slider limit.** No static star can be smaller than 9/8 of its Schwarzschild radius (Buchdahl's limit). When the slider passes that point the object collapses to a black hole, and the drawer explains why.

**Analogy view.** Height is a scaled, softened Newtonian potential summed over up to 3 objects, z = −k Σ Mᵢ / √(rᵢ² + ε²), where k is the exaggeration factor and ε avoids a spike at the center.

**Reference cases for unit tests**

| Case | Input | Expected |
| --- | --- | --- |
| Earth Schwarzschild radius | 1 Earth mass | about 8.87 mm |
| Sun Schwarzschild radius | 1 solar mass | about 2.95 km |
| Earth surface clock | sea level vs far away | about 0.022 s slower per year |
| Sun surface clock | photosphere vs far away | about 67 s slower per year |
| Neutron star surface | 1.4 solar masses, R = 12 km | clock rate about 0.81 |
| Light grazing the Sun | b = 1 solar radius | about 1.75 arcseconds |
| Shape continuity | any R > 9/8 r\_s | inside and outside heights and slopes match at R |

## Implementation

The feature plugs into the existing stack (Astro + React islands on the website, the Python library as reference) and adds one 3D library.

| Need | Choice |
| --- | --- |
| 3D grid, camera, lighting | [Three.js](https://threejs.org) through [react-three-fiber](https://r3f.docs.pmnd.rs) |
| Orbit controls, labels in 3D, helpers | [@react-three/drei](https://github.com/pmndrs/drei) |
| Grid surface | One `PlaneGeometry` (about 128 × 128 vertices) whose heights and vertex colors are recomputed from the formulas on each slider change |
| Color scale for clock rate | d3-scale-chromatic or a hand-picked colorblind-safe ramp |
| 2D fallback | SVG cross-section, same formulas |
| Physics (website) | New `curvature.ts` next to the existing gravity module |
| Physics (Python) | New `curvature` module in the library, plus a notebook that plots the well in 3D with Matplotlib |
| Tests | Python generates test vectors for the reference cases above; Vitest checks the TypeScript against them |

**Performance.** The 3D island loads only when the user opens this scenario (lazy import), so the rest of the site keeps its load time. Target 60 fps on a mid-range Android phone; lower the grid resolution automatically if frames drop.

**State in the URL.** Object preset or mass and radius, view mode, exaggeration factor and probe position, so a shared link shows the same scene.

## Milestones

The feature ships in three small steps, each usable on its own.

1. **Real shape, one object.** 3D grid with presets, compress slider, time-as-color, probe, 2D fallback, "Why?" drawer with the caveat.
2. **Analogy view.** Rubber-sheet mode with up to 3 draggable objects and a toggle to compare with Real shape.
3. **Light and orbits (stretch).** Light ray and marble launcher with bending angle.

**Done when**

- [ ] All reference cases pass in both Python and TypeScript
- [ ] Probe values match the main app's gravity scenario for the same mass and distance
- [ ] 60 fps on a mid-range Android phone, and the 2D fallback works without WebGL
- [ ] 5 testers can explain in their own words why the rubber sheet is only an analogy

## Open questions

- [ ] Where does it live in the app: its own scenario in the menu, or a tab inside the gravity scenario?
- [ ] Should spinning objects (Kerr black holes, frame dragging) ever be in scope? They need a different, harder model.
- [ ] Ship milestone 1 alone first, or wait for the Analogy view so the familiar picture is there from launch?
