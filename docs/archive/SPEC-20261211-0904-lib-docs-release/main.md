# SPEC-20261211-0904: lib docs release

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-11 09:04
**Activated:** 2026-12-11 17:07
**Completed:** 2026-12-12 15:06
**Paused at:** 2026-12-12 14:30 — criterion 4 (docs on GitHub Pages) waits for the repo going public; PR #7 merged with the SPEC active, user chose pause (2026-12-12 14:30: "pode pausar a SPEC")
**Resumed at:** 2026-12-12 15:03
**Final commit:** `fe409c0`
**Keywords:** pypi, mkdocs, github-pages, notebook, colab, readme, release, trusted-publishing
**Features:** lib
**Branch:** chore/close-lib-docs-release
**Program:** relativity-playground
**Workspace:** —
**Origin:** product spec `docs/product-spec.md` § Phase 1 (2026-12-11)
**Summary:** Release library v0.1: MkDocs Material docs on GitHub Pages, the twin paradox notebook (opens in Colab), README with badges, and PyPI publishing via trusted publishing.

## Goal

Make `pip install relativity-playground` work and give the library the docs and examples that make it a credible portfolio piece.

## Scope

**IN:**
- MkDocs Material site: quickstart, API reference (mkdocstrings), physics notes (assumptions: constant speed, instant acceleration, Julian year); deployed to GitHub Pages from CI
- `python/notebooks/twin_paradox.ipynb`, runs top to bottom, "Open in Colab" badge
- README: what it is, install, example, badges (tests, PyPI version, docs); `LICENSE` (MIT)
- Release workflow on tag `v*`: build with uv, publish via PyPI trusted publishing; TestPyPI dry run first; version 0.1.0

**OUT:**
- Animated GIF of the website in the README (needs the live site → phase1-launch)
- GPS and black-hole notebooks (v0.2, Phase 2)

## Invariants

- NEVER a PyPI token in the repo or docs; ALWAYS trusted publishing (R.15)

## Implementation

Docs live in `python/docs/` with `mkdocs.yml`; the notebook imports the installed package (no path hacks), so it doubles as an install test.

### Data model

| Entity | Fields / change |
|---|---|
| — | no data change |

## Risks

- The PyPI name gets taken before release (it was free on 2026-12-11) — mitigation: release 0.1.0 as soon as lib-special-v01 closes.

## Success signals

- A stranger can install the package and reproduce the Proxima example from the README in under five minutes.

## Acceptance criteria

- [x] Docs build in strict mode (2026-12-11 17:40, commit `97f7453`, verify: exit 0) | verify: `cd python && uv run mkdocs build --strict`
- [x] Twin paradox notebook executes without error (2026-12-11 17:40, commit `97f7453`, verify: exit 0) | verify: `cd python && uv run jupyter nbconvert --to notebook --execute notebooks/twin_paradox.ipynb --stdout > /dev/null`
- [x] Version 0.1.0 installs from PyPI in a clean venv and the README example runs (2026-12-12 13:21, commit `614a146`, verify: exit 0) | verify: `rm -rf .scratch/pypi-venv && uv venv -q .scratch/pypi-venv && uv pip install -q --refresh --python .scratch/pypi-venv relativity-playground==0.1.0 && .scratch/pypi-venv/bin/python -c "import relativity_playground"`
- [x] Docs site is live on GitHub Pages and linked from README and PyPI | evidence: manual @aliothbl (2026-12-12 15:03, commit `fe409c0`, evidence: user @aliothbl 2026-12-12 15:02: "docs ok"; https://aliothbl.github.io/relativityplayground/ HTTP 200 (docs.yml run 48994183298); linked from README and the PyPI 0.1.0 description)
