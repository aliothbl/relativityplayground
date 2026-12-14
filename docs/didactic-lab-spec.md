# Didactic Lab — product spec

Dec 13, 2026 · @aliothbl · source: owner's "Fase 3 — Laboratório didático" (pt-BR), recorded here in English on 2026-12-14. Named **Didactic Lab** in this repo to avoid confusion with Phase 3 (Seeing Relativity) of `docs/product-spec.md`. Work is tracked in program `docs/programs/didactic-lab.md`.

## Overview

The Didactic Lab turns Relativity Playground from a calculator into a laboratory: seven interactive modules that explain *why* relativity works, starting from the constant speed of light. The first delivery is modules 1 (Train and light) and 2 (Light clock), because everything else builds on them.

**How it fits.** Separate from what exists and changes nothing already shipped. It reuses the physics core (Python + TypeScript), the layout, the "Why?" drawer, i18n and URL sharing. Modules 6 and 7 do not duplicate work: they link the visual effects of the product spec and the Spacetime Fabric (live at `/spacetime-fabric/`) into the learning trail.

**Audience.** Curious people and relativity enthusiasts, high-school and early-university students, and teachers who want a classroom demo.

**Quality bar.** Every module should make an enthusiast say "I finally get it": exact physics, smooth animation on phones, texts reviewed by someone who knows physics.

**Out of scope.** Accounts, gamification with points, relativity with arbitrary acceleration, rotating black holes.

## Pattern shared by every module

Every module follows the same four steps, so users learn the controls once.

1. **Question.** A concrete situation: "The train moves at 80% of light speed and someone switches on a flashlight. What speed does the platform measure for that light?"
2. **Prediction.** The user picks an answer or drags a value *before* seeing the result. Predicting and being wrong is what makes learning stick.
3. **Reveal.** The animation runs and shows the result. If the prediction was wrong, a short line names the most common mistake ("Newton's intuition says 1.8c, but…").
4. **Explore.** Sliders unlocked, frame switch, and the "Why?" drawer with the three levels (Simple, Curious, Math), as in the rest of the app.

**Fixed elements of every module**

- **Frame switch.** A "View from the train / View from the platform" button (or traveler / Earth) with an animated transition. It is the core idea of relativity, so it is always at hand.
- **Slow motion and pause.** Animation speed control (0.1× to 2×) and frame-by-frame stepping, so a teacher can stop and explain.
- **Link per scene.** All state (module, step, speed, frame) goes in the URL, like the rest of the app.
- **Languages.** English, Portuguese and Spanish in every delivery (decision 2026-12-14: Spanish is public and the parity guard needs every key in every locale; the owner reviews es as with pt). At most two sentences per screen.
- **Accessibility.** Every animation has a text description and honours the system's reduce-motion setting.
- **Trail.** Modules sit on a suggested trail (1 → 7), but any can be opened directly.

## Module 1: Train and light (delivery 3A)

The postulate that changes everything: light has the same speed for everyone, on the train or standing on the platform.

**Scene.** A side view of a train passing a platform. On the train, one person throws a ball forward and another switches on a flashlight. On the platform, an observer measures both speeds with a "radar".

**Controls**

- Train speed: 0 to 99% of c, with marked stops (bullet train, 10%, 50%, 80%, 99%).
- Ball speed relative to the train: 0 to 99% of c.
- Frame: view from the train or from the platform.

**What the user sees**

- The ball: at low speeds Newton's sum works (train 300 km/h + ball 100 km/h ≈ 400 km/h). At high speeds the radar shows the simple sum fails: train 80% + ball 50% gives 92.9% of c, not 130%.
- The light: the platform radar always shows c, whatever the train speed. A side-by-side counter shows "Newton would say" against "what is measured".
- A small chart of the ball's measured speed against the train speed, with Newton's curve and the real curve, which never passes c.

**Typical prediction.** "The train moves at 80% of c. What speed does the platform measure for the flashlight's light?" Options: 180% of c, 100% of c, 20% of c.

**"Why?" drawer.** Simple: "Light does not add to the train. For that to work, time and space have to adjust, and that is what the next modules show." Curious: the Michelson–Morley experiment (1887). Math: relativistic velocity addition with the user's numbers.

## Module 2: Light clock (delivery 3A)

Derives time dilation in front of the user, from constant light speed and Pythagoras alone.

**Scene.** A clock made of two mirrors, one above the other, with a photon bouncing between them. Each round trip is a "tick". One clock is on the train and an identical one on the platform.

**What the user sees**

- From the train, the photon goes straight up and down.
- From the platform, the train clock's photon zigzags diagonally, a longer path. Since light has the same speed, each tick takes longer.
- A right triangle is highlighted on the zigzag and the formula builds step by step: legs ct₀ and vt, hypotenuse ct, then t = γ t₀.
- Tick counters of both clocks side by side, and the live γ factor as the slider moves.

**Controls.** Train speed, distance between the mirrors (to show the result does not depend on it), frame, slow motion.

**Bridge to the app.** A "Now use this on a trip" button opens the existing Space Trip scenario at the same speed.

## Module 3: Simultaneity (delivery 3B)

Shows that "at the same time" depends on who is looking — the idea that resolves almost every paradox.

**Scene.** Two lightning bolts strike both ends of the train. One person stands in the middle of the train and another in the middle of the platform, exactly aligned at the instant of the strikes.

**What the user sees**

- From the platform, both light fronts reach the platform person together: the strikes were simultaneous.
- The train person moves toward the front light and away from the back one, so sees the front strike first.
- Switching to the train frame, the animation shows that for them the strikes really were not simultaneous: the front one happened first.
- A timeline below shows both events and the time difference in each frame.

**Prediction.** "Who saw the strikes at the same time?" Options: only the platform, only the train, both.

## Module 4: Twin paradox, live (delivery 3B)

Actually resolves the paradox instead of only giving the number, as Space Trip already does.

**Scene.** Split screen: above, the ship going to a star and back; below, a spacetime diagram drawn live, with the Earth twin's straight line and the traveler's "V".

**What the user sees**

- Birthday marks on both lines, showing the "V" has fewer marks.
- Light signals each twin sends the other once a year, drawn as 45° lines. On the way out the traveler receives them slowly; after the turnaround, many in quick succession.
- At the turnaround, the traveler's lines of "now" swing suddenly. That is where the symmetry breaks, and the "Why?" drawer explains that only the traveler changed frames.

**Controls.** Distance to the star, speed, and a button to see the diagram from the traveler's point of view on the way out and back.

## Module 5: Interactive Minkowski diagram (delivery 3B)

A sandbox for people who want to play with spacetime geometry.

- The user places events (points) on the diagram and drags a speed slider. A second observer's axes tilt like scissors, and each event's coordinates are shown in both systems.
- Each event's light cone splits the diagram into past, future and "elsewhere". Events outside the cone can swap order; events inside never do, which shows why causality is safe.
- Presets that reopen earlier modules in the diagram: the strikes of module 3 and the trip of module 4.
- Hyperbolas of constant proper time, to show that each observer's "one second" falls in different places on the diagram.

## Module 6: What the universe looks like near c (delivery 3C)

A first-person flight through a star field that gathers the product spec's visual effects in one place and adds beaming.

- **Aberration.** Stars bunch up ahead of the ship as speed rises, forming a "tunnel".
- **Doppler.** Stars ahead turn blue and those behind red, until they leave the visible range.
- **Beaming.** Light ahead becomes much brighter and light behind almost vanishes.
- **On/off.** Each effect has its own toggle, so the user sees what each one does alone.
- **Reference.** A "known scene" mode with a famous constellation, to compare with the real sky.

**Reuse.** The formulas and 2D star field of the product spec (Phase 3, Seeing Relativity) are the base. Here it gets a 3D WebGL version, with 2D as the fallback.

## Module 7: General relativity (delivery 3C)

Closes the trail by showing gravity also changes time, linking what exists instead of rebuilding it.

- **Einstein's elevator (new).** A person in a closed elevator cannot tell whether they are at rest on Earth or accelerating in space. A light beam crossing the elevator bends in both cases. The bridge between the earlier modules and gravity.
- **Curved grid and orbits.** Opens the Spacetime Fabric (`/spacetime-fabric/`, already live) with a guided predict-and-reveal script.
- **GPS.** Opens the existing GPS mini-scenario with the question "How far off would GPS be per day without relativity?" before revealing about 10 km.

## Physics and tests

Every formula goes first into the Python library (new module `kinematics`, version 0.4) and is mirrored in TypeScript, with the same test vectors the app already uses.

**Velocity addition (module 1).** Speed u of something inside a train moving at v:

```latex
w = \frac{u + v}{1 + uv/c^2}
```

**Light clock (module 2).** Pythagoras on the zigzag gives time dilation:

```latex
(ct)^2 = (ct_0)^2 + (vt)^2 \;\Rightarrow\; t = \frac{t_0}{\sqrt{1 - v^2/c^2}} = \gamma\, t_0
```

**Simultaneity and Minkowski (modules 3 to 5).** Lorentz transformation of an event (x, t):

```latex
x' = \gamma\,(x - vt) \qquad t' = \gamma\left(t - \frac{vx}{c^2}\right)
```

**Beaming (module 6).** Observed brightness grows with the Doppler factor D to the fourth power (bolometric).

**Reference cases**

| Case | Input | Expected |
| --- | --- | --- |
| Light on the train | train at any v < c, u = c | w = c exactly |
| High-speed addition | v = 0.8c, u = 0.5c | w ≈ 0.929c |
| Low-speed addition | v = 300 km/h, u = 100 km/h | w ≈ 400 km/h (difference under 1 nm/s) |
| Light clock | v = 0.6c | γ = 1.25 (4 ticks on the train for 5 on the platform) |
| Strikes on the train | 400 m train (train frame), v = 0.5c, simultaneous on the platform | on the train, the front strike happens about 0.67 µs earlier |
| Causality | event inside the light cone | order never flips for any v < c |

## Implementation

Uses the existing stack (Astro + React islands, Python library as reference) and adds only what precise 2D animation and the 3D flight need.

| Need | Choice | Modules |
| --- | --- | --- |
| 2D scenes (train, mirrors, strikes) | SVG + [Motion](https://motion.dev), with its own simulation clock | 1, 2, 3, 7 |
| Controllable timeline (pause, slow motion, frame step) | One simulation clock: every scene is a pure function of time t, so pausing and rewinding is just changing t | all |
| Spacetime diagrams | SVG + d3-scale, drawn from the Lorentz transformation | 4, 5 |
| Formula built step by step | KaTeX, each step revealed in sequence | 2, all in the drawer |
| Star-field flight | Three.js via react-three-fiber, with a shader for aberration, Doppler and beaming; Canvas 2D fallback | 6 |
| Real star catalogue | Subset of Hipparcos or HYG (about 9,000 naked-eye stars) | 6 |
| Drag-and-drop events | Native pointer events, large touch targets on phones | 5 |
| Predictions and answers | One JSON file per module, translated through the same i18n | all |

**Scene architecture.** Each module is a function `scene(t, params, frame)` that returns what to draw. Switching frames applies the Lorentz transformation to the scene's objects, so the two points of view never contradict each other.

**Performance.** Each module loads only when opened. Target 60 fps on a mid-range Android; module 6 lowers its star count automatically if it falls below that.

**Privacy.** Predictions stay in the browser. To learn which questions people miss most, anonymous events in the existing cookieless analytics can be used later.

**Visual style (decision 2026-12-14).** Clean science-book look: flat shapes, thin lines, the site's indigo/slate palette, consistent with the existing scenarios and spacetime diagram.

## Deliveries

Three deliveries, each complete and publishable on its own; no dates yet (split confirmed by the owner 2026-12-14).

| Delivery | Contents | Exit |
| --- | --- | --- |
| 3A | Shared base (simulation clock, frame switch, predict → reveal flow, trail page) + module 1 Train and light + module 2 Light clock; library `kinematics` v0.4 + TypeScript mirror | "Done when" below, for modules 1–2 |
| 3B | Module 3 Simultaneity, module 4 Twin paradox live, module 5 Minkowski sandbox (all on spacetime diagrams) | "Done when", modules 3–5 |
| 3C | Module 6 Flight near c (WebGL + catalogue), module 7 General relativity (elevator, guided Fabric, GPS question) | "Done when", modules 6–7 |

Delivery 3A also builds what the others reuse: the simulation clock, the frame switch and the predict-and-reveal script.

**Done when (each delivery)**

- [ ] Every reference case passes in Python and TypeScript
- [ ] 60 fps on a mid-range Android, and reduce-motion works
- [ ] English, Portuguese and Spanish texts reviewed by someone who knows physics (the owner, for now — decision 2026-12-14)
- [ ] 5 people without a physics background complete the modules and explain the result in their own words (owner approval for now, as in the Phase 1 launch — decision 2026-12-14)
- [ ] Every scene opens correctly from a shared link

## Open questions

- [x] Who reviews the physics and texts? — the owner, for now (2026-12-14); an external physics teacher or student can join later.
- [x] Visual style? — clean science book (2026-12-14).
- [ ] A "teacher mode" (lesson script, full-screen scenes) in this phase or later? — not planned in any delivery yet.
- [x] Should module 7 wait for the Spacetime Fabric? — no: the Fabric is already live, module 7 links it.
