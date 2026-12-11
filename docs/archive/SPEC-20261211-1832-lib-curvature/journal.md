# Journal — SPEC-20261211-1832

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 19:34
**Where I am:** implementation done: curvature module, constants, 63 curvature tests, 514 vectors, notebook, docs page; all checks green
**Next step:** specctl verify → close → PR → merge after CI
**Last decision:** radius=None = black hole; radius ≤ 9/8 r_s raises ValueError (Buchdahl)
**Current blocker:** none
**On resume, read:** this SPEC's main.md, docs/features/lib.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | constants + curvature.py | done | 2026-12-11 19:36 |
| 2 | test_curvature.py (reference, mpmath, astropy, Hypothesis, validation) | done | 2026-12-11 19:38 |
| 3 | vectors (514) + web PENDING_MIRROR | done | 2026-12-11 19:40 |
| 4 | notebook + docs/curvature.md | done | 2026-12-11 19:42 |
| 5 | features, verify, close | in progress | 2026-12-11 19:43 |

### Confirmed facts / Likely inferences / Open questions
- fact: reference values: Earth r_s 8.870 mm, Sun r_s 2.953 km, Earth 0.02194 s/yr, Sun 66.98 s/yr, neutron 0.8096, Sun bending 1.7512″.
- fact: pytest 121, mypy, ruff, vectors --check, notebook nbconvert, web vitest 419 all pass; docs/curvature.md builds with mkdocs --strict using lib-docs-release's mkdocs.yml (scratch build).
- inference: lib-docs-release merge must add `curvature.md` to its mkdocs nav and reconcile uv.lock (pyproject hunks are identical).
- question: the source spec's product questions (placement, Kerr, milestone order) are for the web SPECs, not this library.

### Key user answers
- "Isso, manda bala" (2026-12-11) — loop 1→2→3 autonomously; this is step 3.

### Failed attempts
- horizon mpmath reference recomputed r_s from G·M → off by rounding; use the float r_s.

### Files touched
python/src/relativity_playground/{curvature,constants,vectors,__init__}.py, python/tests/{test_curvature,test_vectors}.py, python/test-vectors.json, python/pyproject.toml, python/uv.lock, python/notebooks/spacetime_well.ipynb, python/docs/curvature.md, web/src/physics/vectors.test.ts, docs/features/{lib,web/physics}.md

### Where I stopped
Before verify/close.

### Sessions (max 5 lines + 1 aggregate)
- 2026-12-11 19:30–19:43 — implemented and tested.

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-11 19:27 — [activation] SPEC activated (branch feat/lib-curvature, base main)

## 2026-12-11 19:33 — [decision] Black holes and Buchdahl limit in the API

Open point from main.md ("raises or reports black hole"): `radius=None` means a black hole / point mass (exterior only, r ≥ r_s required, rate 0 and height 0 at r_s, slope ∞); a finite radius ≤ 9/8 r_s raises ValueError naming Buchdahl's limit and suggesting radius=None. Added public `flamm_slope` (needed for the continuity criterion and useful for the web mesh normals). Constants: G CODATA 2018, IAU 2015 nominal GM/R for Sun and Earth, masses = GM/G (astropy cross-check).
⎿ commit 7b4eda7+dirty · 12 files changed, 5020 insertions(+), 88 deletions(-)

## 2026-12-11 19:33 — [decision] Vectors, web pending list, docs placement

Curvature cases appended to test-vectors.json (schema stays @1, inputs carry a `body` label string; 514 cases). web vectors.test.ts would fail on unknown fns, so it now lists them in PENDING_MIRROR (asserted disjoint from RUNNERS) until SPEC web-curvature-mirror. The MkDocs site only exists on the unmerged lib-docs-release branch: the docs deliverable is python/docs/curvature.md (physics notes + mkdocstrings API), verified with that branch's mkdocs.yml in a scratch strict build; the nav entry gets added when lib-docs-release merges main. pyproject docs group copied byte-identical from that branch.
⎿ commit 7b4eda7+dirty · 12 files changed, 5020 insertions(+), 88 deletions(-)

## 2026-12-11 19:33 — [note] verify: 4/4 criteria passed (commit `7b4eda7`)

- PASS: Reference cases and continuity hold (pytest) | verify: `cd …
- PASS: Test vectors include the curvature cases and are up to date…
- PASS: Typecheck and lint clean | verify: `cd python && uv run myp…
- PASS: The spacetime well notebook executes | verify: `cd python &…

## 2026-12-11 19:34 — [completion] All 4 criteria verified

curvature module + constants; 63 curvature tests (reference table, mpmath, astropy, Hypothesis, validation); 514 vectors; notebook executes; docs/curvature.md; mypy/ruff clean; web suite green with PENDING_MIRROR. Features lib and web/physics updated.
⎿ commit 7b4eda7+dirty · 12 files changed, 5020 insertions(+), 88 deletions(-)

## 2026-12-11 19:34 — [attempt] First close aborted on a flaky property test

close ran the full suite and Hypothesis hit test_traveling_twin_never_ends_older (d=1e12, beta=1e-9, a=1.807, b=0): traveler−a exceeded stay−b by rounding (true gap ~1e-13 yr < 1 ulp of a 2e5-yr age). Pre-existing test fragility, not a physics bug; fixed with a 4-ulp slack. My chained command still committed "Close …" (index only, docs/active still present) and pushed/opened PR #12 before the abort was noticed; corrected by a follow-up commit (no force push), PR not merged until the real close.
⎿ commit f67e2ce+dirty · 1 file changed, 6 insertions(+), 1 deletion(-)
