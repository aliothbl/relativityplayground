# Review: Task 01 - Fabric core: presets, state + URL codec, view math, color ramp, probe values, labels

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-11
**Task file:** 01_task.md
**Review cycle:** 1/3
**Status:** APPROVED WITH OBSERVATIONS

## Summary

Task 1.0 adds six pure modules in `web/src/scenarios/fabric/` (presets, state + URL codec v=1, view math, viridis ramp, probe, Intl labels) and 19 Vitest tests. The physics framing is correct, and every number comes from `web/src/physics` (P-1):

- **Collapse.** `bodyOf` uses the same `radius <= 1.125·r_s` comparison on the same value that `checkBody` uses, so a star the physics would reject can never reach the physics module.
- **Extent and exaggeration.** The extent stays continuous through the collapse, and the exaggeration cap holds.
- **Probe.** Probe values call the scalar physics directly.

An independent sweep (scratch test, not committed) moved the compress slider in 1,001 steps for all five presets plus two extreme custom objects (1e20 kg at 1e9 km and at 1 m). It called `bodyOf`, `viewExtent`, `maxExaggeration`, `autoExaggeration`, `probeValues` (fractions 0, 0.01, 0.2499, 0.25, 0.5, 1) and `crossSection`:

- No physics error was thrown.
- The largest `depth·10^cap / extent` was 0.99975 (≤ 1, so no needle).
- The auto exaggeration steps down smoothly: Earth 4→0, Sun 2→0, white dwarf 1→0, neutron star and black hole 0, giant custom 9→0.
- A 128-segment mesh builds in about 1 ms.

The findings below are doc drift from the techspec, a small codec cross-field leak, a robustness gap in `probeValues`, and missing invariant tests. None of them blocks.

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/scenarios/fabric/presets.ts | ✅ OK | 0 |
| web/src/scenarios/fabric/state.ts | ⚠️ Issues | 3 (1 Medium, 2 Low) |
| web/src/scenarios/fabric/view.ts | ⚠️ Issues | 2 (1 Medium, 1 Low) |
| web/src/scenarios/fabric/color.ts | ✅ OK | 0 |
| web/src/scenarios/fabric/probe.ts | ⚠️ Issues | 1 (Medium) |
| web/src/scenarios/fabric/labels.ts | ⚠️ Issues | 2 (Low) |
| web/src/scenarios/fabric/fabric.test.ts | ⚠️ Issues | 2 (1 Medium, 1 Low) |
| web/package.json | ✅ OK | 0 (three/r3f/drei/@types/three for tasks 2–3, matching the techspec) |

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

No high findings.

### 🟡 Medium

**M1 — URL contract and interfaces differ from the techspec, and no decision records it** (`state.ts:9-12, 74, 89-97`; `view.ts:92`; `probe.ts:17`)

- **URL contract.** The techspec (§ Main Interfaces, § Data Models) defines `FabricObject` custom as `{ mass, massUnit }` and the URL keys as `o, rk, m, mu, x, p, pa`. The code adds `radiusKm` to the custom object and a new URL key `r0` (the object's own radius, which is the top of the compress slider). This design is sound, because a custom object needs its own radius as the top of the slider. But it changes the v=1 URL contract, which AC-3 depends on.
- **Interfaces.** The techspec names `fillMesh(radii, body, extent, k, out)` (fills preallocated arrays, uses `curvatureGrid`) and `probeValues(s)` returning `{ rM, …, escapeMS, horizonM }`. The code ships `buildMesh(body, extent, k, segments)`, which allocates new arrays each call and uses the scalar physics, and `probeValues(fraction, body, extent)` returning `{ r, escape, horizon }`.
- **Fix.** Record the deviations with `specctl log … decision` and update techspec § Main Interfaces / § Data Models (add `r0`, the custom `radiusKm`, and the real signatures) before task 2 builds on them.

**M2 — `buildMesh` allocates on every call, despite the "allocate nothing on drags" design** (`view.ts:92-125`)

- **The problem.** Each call allocates three typed arrays (about 350 kB at 128 segments), a `Map`, and one tuple per distinct radius. Task 3 rebuilds the mesh on every slider and exaggeration change. On the mid-range Android target (AC-7) this adds GC pressure during drags. Raw speed is not the issue: about 1 ms per build was measured.
- **Fix.** Accept an optional preallocated `out: Mesh`, or provide `fillMesh(out, …)` as the techspec does. Keep the float64 scalar path, which is the right call for precision (task 1.3 says "float64 physics → float32 positions"). For example:
  ```ts
  export function buildMesh(body: Body, extent: number, exaggeration: number, segments: number, out?: Mesh): Mesh {
    const n = segments + 1;
    const mesh = out && out.positions.length === n * n * 3 ? out : allocMesh(n);
    ...
  }
  ```
  Exaggeration only scales the y component, so a k-only change could also rescale positions without recomputing the physics.

**M3 — `probeValues` and `innerRadius` treat `radius: undefined` as a star** (`probe.ts:19,25`; `view.ts:27`)

- **The problem.** `Body.radius` is `number | null | undefined`, and the physics treats `undefined` as a black hole (`body.radius ?? null`). `innerRadius` and the `horizon` branch test `=== null`. A caller passing `{ mass }` for a black hole would get `innerRadius = 0`, so `clockRate(0, bh)` throws `PhysicsInputError`, and `horizon` would be null. `probeValues` already handles `undefined` in `inside`, so the module is inconsistent with itself. `bodyOf` always sets `radius` explicitly, so this does not show up today.
- **Fix.** Normalize with `const R = body.radius ?? null;` in `innerRadius`, and use it in `probeValues` for `inside` and `horizon`.

**M4 — The central invariant has no test** (`fabric.test.ts`)

- **The gap.** The tests check the collapse boundary for the Sun and the cap for Earth at x=12. They do not check the property that keeps the page from crashing or showing a needle: for every compress position of every preset, view, probe and cross-section calls must not throw, and `depthAt(0)·10^effective ≤ extent`. The reviewer's sweep shows it holds today. A regression test would keep it that way.
- **Fix.** For example:
  ```ts
  it("never throws and never draws a needle along the compress slider", () => {
    for (const id of PRESET_IDS) {
      const s = stateForPreset(id), top = objectRadiusKm(s.object), m = objectMass(s.object);
      for (let i = 0; i <= 200; i++) {
        const b = bodyOf({ ...s, radiusKm: top === null ? null : radiusFromPosition(i / 200, top, m), exaggeration: 12 });
        const ext = viewExtent(b);
        expect(depthAt(0, b, ext) * 10 ** maxExaggeration(b, ext)).toBeLessThanOrEqual(ext);
        for (const f of [0, 0.25, 1]) expect(() => probeValues(f, b, ext)).not.toThrow();
      }
    }
  });
  ```

### 🟢 Low

**L1 — When the object falls back, the radius from the URL is applied to Earth** (`state.ts:103-112`)

- **The problem.** An invalid or truncated custom URL falls back to Earth, but its `rk` is still applied to Earth. For example, `v=1&o=custom&m=2&mu=sun&rk=20` (missing `r0`) restores Earth compressed to 20 km. It is valid with respect to the new object, but it is not what anyone shared.
- **Fix.** When `decodeObject` falls back, also reset `rk` (and arguably `x`) to the fallback's defaults. For example, return a `fellBack` flag and skip `rk` when it is set.

**L2 — Shallow freeze and a shared reference** (`state.ts:38, 100`)

- **The problem.** `Object.freeze(stateForPreset("earth"))` only freezes the top level. `decodeObject` returns `DEFAULT_STATE.object` by reference, so a consumer that mutates a decoded state's `object` would corrupt the default.
- **Fix.** Return `stateForPreset("earth").object`, or deep-freeze.

**L3 — Duplicate import from `../../physics`** (`view.ts:5-6`)

- **Fix.** Merge `JULIAN_YEAR` into the first import.

**L4 — Distances round up without moving to the next unit** (`labels.ts:11-13`)

- **The problem.** `formatDistance(999.7)` gives "1,000 meters", and values just under 1e6 km give "1,000,000 kilometers".
- **Fix.** Optional: pick the unit after rounding, or compare against a threshold such as `999.5`.

**L5 — The rate shows "1" for negligible deficits** (`labels.ts:28-31`)

- **The problem.** At the bottom of the custom range (1e20 kg at 1e9 km, deficit about 1.5e-19), `rate` is exactly 1.0 in float64 and displays "1". This is honest, but the panel should rely on `lostPerYearS` there.
- **Fix.** Optional: a comment noting this, or a dedicated label in task 2.

**L6 — Small test gaps** (`fabric.test.ts`)

- `formatMass` is untested.
- No codec test covers `rk=bh` on a preset, a custom object with `r0=bh`, or a custom URL missing `r0`.
- The color-ramp monotonicity loop accumulates `t += 0.1` in floating point. It works, but `for (let i = 0; i < 10; i++)` with `t = i / 10` is clearer.

## ✅ Positive Highlights

- **Collapse rule matches the physics guard.** `bodyOf` compares `radiusKm·1000 <= buchdahlRadius(mass)`, which is the same expression `checkBody` uses. The physics can never receive a sub-Buchdahl star, and collapsing "by state, not by mutation" lets the star re-inflate when dragged back (AC-2, and the invariant against drawing a static star below 9/8 r_s).
- **Precision.** Depths are computed as the difference of float64 `flammHeight` values and converted to float32 only at the end. Clock deficits use `secondsLostPerYear / JULIAN_YEAR`, which is the cancellation-free path, instead of `1 − clockRate`. Earth's deficit range (log10 −9.91 to −8.98) comes out clean.
- **Framing math checks out.** The rim sits exactly at 0, the black-hole interior is clamped to r_s (flat horizon disc, `inHorizon` flag), and `maxExaggeration` uses `floor(log10(extent/deepest))`, which guarantees depth ≤ extent. The slider's log scale round-trips to 1e-12.
- **The codec is defensive.** Values are parsed per field, `finite` rejects empty strings and NaN, exaggeration must be an integer from 0 to 12, compression only shrinks the object, and an unknown version gives the defaults. `String(number)` round-trips exactly. Preset URLs stay short.
- **Correct viridis endpoints** (#fde725 and #440154), monotonic in lightness, and a flat scene maps to the middle of the ramp.
- The modules follow Space Trip's pure-module layout and stay small and readable.

## Standards Compliance

Standards source: CLAUDE.md, docs/CONSTITUTION.md (P-1, P-3, P-4, P-5), techspec.md, ESLint config (i18next no-literal-string), Space Trip module conventions.

| Standard | Status |
|----------|--------|
| Project code conventions (pure modules, Space Trip layout) | ✅ |
| P-1 every number from `web/src/physics` | ✅ |
| P-3 numbers via Intl | ✅ |
| P-4 URL state, versioned codec | ✅ (`r0` key not in the techspec, see M1) |
| Lint / format (`npm run lint`) | ✅ passes |
| Typecheck (`npm run check`) | ⚠️ 1 error, from task 2's in-progress file `src/pages/[locale]/spacetime-fabric/index.astro` (missing `components/fabric/SpacetimeFabric`). Not caused by this task: its files type-check clean. |
| Tests (`npx vitest run src/scenarios/fabric`) | ✅ 19/19 pass; coverage gap M4 |
| Techspec alignment | ⚠️ interface and URL drift, see M1 |

## Recommendations

1. Record and propagate the techspec deviations: the `r0` key, the custom `radiusKm`, and the real `buildMesh` and `probeValues` signatures (M1).
2. Add the slider-sweep invariant test (M4).
3. Normalize `radius ?? null` in `innerRadius` and `probeValues` (M3).
4. Before task 3 wires the mesh to drags, make `buildMesh` reuse a preallocated output (M2).
5. Optional: L1 (reset `rk` when the object falls back), L2, L3, and the L6 test additions.

## Verdict

**APPROVED WITH OBSERVATIONS.** The physics framing, the collapse rule, the exaggeration cap, the mesh and cross-section depths, and the probe values are correct and backed by `web/src/physics`. Tests, lint, and this task's typecheck are clean. The Medium items should be addressed early in task 2 (M1, M3, M4) or before task 3 (M2), because later tasks build directly on these interfaces.
