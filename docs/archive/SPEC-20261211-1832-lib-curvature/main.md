# SPEC-20261211-1832: lib curvature

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-11 18:32
**Activated:** 2026-12-11 19:27
**Completed:** 2026-12-11 19:34
**Paused at:** —
**Final commit:** `9a44b31`
**Keywords:** curvature, schwarzschild, flamm, buchdahl, clock-rate, escape-speed, light-bending, test-vectors, notebook
**Features:** lib
**Branch:** feat/lib-curvature
**Program:** spacetime-fabric
**Workspace:** —
**Origin:** `docs/spacetime-fabric-spec.md` (user, 2026-12-11 18:30)
**Summary:** Python `curvature` module (Schwarzschild radius, Flamm shape inside/outside, clock rate inside/outside, escape speed, light bending, Buchdahl limit) with the source spec's reference cases as test vectors, plus a 3D notebook.

## Goal

Give Spacetime Fabric an exact, tested physics source (P-1/P-2): the library computes every number the 3D scene shows, and its test vectors become the contract for the website mirror. Source: `docs/spacetime-fabric-spec.md` § Physics.

## Scope

**IN:**
- `relativity_playground.curvature`: `schwarzschild_radius(mass)`, `flamm_height(r, *, mass, radius)` (exterior paraboloid r ≥ R; interior spherical cap r < R, joined at R with matching height and slope), `clock_rate(r, *, mass, radius)` (exterior and interior Schwarzschild), `seconds_lost_per_year`, `escape_speed(r, *, mass)`, `light_bending(b, *, mass)`, `buchdahl_radius(mass)` = 9/8 r_s; `constants` gains G, Earth and Sun mass/radius (IAU nominal values).
- Input validation (ValueError) like `special`; numerically stable near r_s (no catastrophic cancellation in 1 − r_s/r for r ≫ r_s).
- Test vectors for the source spec's reference cases + shape continuity, appended to `test-vectors.json` (schema stays v1 or bumps with a migration note); mpmath/astropy cross-checks; Hypothesis: clock rate in (0, 1], monotonic in r outside; continuity at R for any R > 9/8 r_s.
- `notebooks/spacetime_well.ipynb`: the well in 3D with Matplotlib (Earth exaggerated, neutron star, black hole), runs top to bottom.
- Docs: API reference page + physics notes section.

**OUT:**
- Analogy-view potential (web-only visual aid), Kerr/rotation, orbits integration.

## Invariants

- ALWAYS exact closed forms from the source spec; no approximations in place of them.
- NEVER a value the website shows that the library cannot reproduce (vectors are the contract).

## Implementation

Pure functions in SI, keyword-only physical parameters, frozen dataclass only if a grouped result helps (probe). Interior formulas valid only for R > 9/8 r_s; below that the API raises or reports "black hole" explicitly (decide in techspec/journal).

### Data model

| Entity | Fields / change |
|---|---|
| test-vectors.json | new `fn` kinds for curvature cases |

## Risks

- Interior cap constant C and slope matching are easy to get subtly wrong — mitigation: continuity property test at many R.
- Earth's clock deficit (~0.022 s/yr) needs care with 1 − √(1 − x) for tiny x — mitigation: use −expm1(0.5·log1p(−x)) style forms; mpmath reference.

## Success signals

- Every reference case in the source spec matches to the stated precision in Python, and the website mirror can be built purely from the vectors.

## Acceptance criteria

- [x] Reference cases and continuity hold (pytest) (2026-12-11 19:33, commit `7b4eda7`, verify: exit 0) | verify: `cd python && uv run pytest -q -k curvature`
- [x] Test vectors include the curvature cases and are up to date (2026-12-11 19:33, commit `7b4eda7`, verify: exit 0) | verify: `cd python && uv run python -m relativity_playground.vectors --check && grep -q schwarzschild_radius test-vectors.json`
- [x] Typecheck and lint clean (2026-12-11 19:33, commit `7b4eda7`, verify: exit 0) | verify: `cd python && uv run mypy src tests && uv run ruff check .`
- [x] The spacetime well notebook executes (2026-12-11 19:33, commit `7b4eda7`, verify: exit 0) | verify: `cd python && uv run jupyter nbconvert --to notebook --execute notebooks/spacetime_well.ipynb --stdout > /dev/null`

## Open questions (user decisions, from the source spec)

- Where does it live: its own scenario in the menu, or a tab inside the gravity scenario?
- Spinning objects (Kerr, frame dragging): ever in scope? (different, harder model)
- Ship milestone 1 alone, or wait for the Analogy view?
