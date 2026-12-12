# Journal — SPEC-20261211-0904

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-12 14:30
**Where I am:** 0.1.0 published on TestPyPI and PyPI (tag v0.1.0, run 48984679510); criteria 1–3 [x]; criterion 4 (Pages docs live) waits for the repo going public
**Next step:** when the user makes the repo public, confirm the docs.yml Pages deploy, collect the evidence, close, PR, merge
**Last decision:** 2026-12-12 13:28: keep the SPEC open until the repo is public (user)
**Current blocker:** repo visibility (user-side, outward-facing)
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | <phase> | pending | 2026-12-11 17:07 |

### Confirmed facts / Likely inferences / Open questions
<!-- anti-hallucination by structure: separate what is KNOWN (verified in code/tests) from what is a GUESS (inferred) from what is OPEN. Never treat an inference as a fact. -->
- fact:
- inference:
- question:

### Key user answers

### Failed attempts

### Files touched

### Where I stopped

### Sessions (max 5 lines + 1 aggregate)

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-11 17:07 — [activation] SPEC activated (branch feat/lib-docs-release, base main)

## 2026-12-11 17:08 — [decision] Docs on GitHub Pages via a public repo; stop before the v0.1.0 tag

User answers (2026-12-11 17:05):
- Docs hosting: "Hacer el repo público (Recommended)" — the user makes aliothbl/relativityplayground public (Settings → General → Danger zone); Pages stays as the contract says.
- PyPI: "Implementa y para antes del tag (Recommended)" — implement docs, notebook, README, LICENSE and release.yml; hand over the exact pypi.org / test.pypi.org pending-publisher steps; STOP before creating tag v0.1.0.
Criteria 3 (install from PyPI) and 4 (docs live, manual evidence) can only be met after the user's outward actions.
⎿ commit 93bfa81+dirty · 2 files changed, 2 insertions(+), 63 deletions(-)

## 2026-12-11 17:13 — [note] Repo goes public only when the project is ready

User (2026-12-11 17:12): "Vou alterar para publico assim que esteja pronto o projeto". So Pages cannot deploy yet: docs.yml always builds strict, and deploys only when the repository is public (github.event.repository.private == false). Criterion 4 (docs live, manual) — and the README/Colab badges — depend on that; at close the gap must go to the user (R.6.2), never deferred by me.
⎿ commit 93bfa81+dirty · 4 files changed, 1619 insertions(+), 65 deletions(-)

## 2026-12-11 17:40 — [note] verify: 2/3 criteria passed (commit `97f7453`)

- PASS: Docs build in strict mode | verify: `cd python && uv run mk…
- PASS: Twin paradox notebook executes without error | verify: `cd …
- FAIL: Version 0.1.0 installs from PyPI in a clean venv and the RE…

## 2026-12-11 17:41 — [blocker] Waiting on the user: PyPI/TestPyPI pending publishers, then the v0.1.0 tag

Done and pushed (5eef354): MkDocs site (strict build PASS, criterion 1 ✓), twin paradox notebook (executes, criterion 2 ✓), READMEs with badges, MIT LICENSE (root + python/), version 0.1.0 (pyproject, __init__, test vectors), docs.yml (build always; Pages deploy only when the repo is public), release.yml (tag v* → tests → build → TestPyPI → PyPI, trusted publishing, environments testpypi/pypi, tag must equal v<version>).
Criterion 3 FAIL as expected (0.1.0 not on PyPI). Needs, from the user (outward-facing, loop gate):
1. pypi.org → Account → Publishing → add pending publisher: project relativity-playground, owner aliothbl, repository relativityplayground, workflow release.yml, environment pypi.
2. test.pypi.org → same, environment testpypi.
3. Go-ahead for me to push tag v0.1.0 (on this branch's HEAD) — that publishes.
Criterion 4 (docs live on Pages, manual) waits for the repo going public ("assim que esteja pronto o projeto") — at close this goes to the user under R.6.2.
Loop stopped here.
⎿ commit 5eef354

## 2026-12-12 13:14 — [unblock] PyPI and TestPyPI pending publishers registered; branch synced with main

User (2026-12-12 10:38): "cadastrei no testpypi também". They had registered pypi.org first (10:36). Values: owner aliothbl, repo relativityplayground, workflow release.yml, environments pypi and testpypi. These match release.yml.
Merged main (45 commits) into the branch. The only conflict was the generated docs/PROGRAMS.md, which was regenerated.
Re-verified at the merge commit: ruff, mypy and pytest 121 pass; mkdocs --strict and notebook exit 0. uv build gives relativity_playground-0.1.0 wheel+sdist. The wheel installs in a clean venv, and the README example prints 4.28 / 0.60 / 21.2 28.6.
Still waiting on the user: go-ahead to push tag v0.1.0, which publishes to TestPyPI then PyPI (outward-facing, irreversible).
Note for criterion 3: its verify uses `python3 -m venv`, which fails on this machine because python3.12-venv (ensurepip) is not installed.
⎿ commit 0ef7cbe

## 2026-12-12 13:18 — [decision] Criterion 3 verify uses uv venv; go-ahead for tag v0.1.0

User (2026-12-12 13:16): "pode enviar a tag, e troca pra uv venv".
- Contract change, authorized by that quote: criterion 3's verify replaces `python3 -m venv` + pip with `uv venv` + `uv pip install --refresh`. The check is the same: a clean venv, install 0.1.0 from PyPI, import. The reason is that python3.12-venv (ensurepip) is missing on this machine.
- Tag v0.1.0 is pushed on the branch HEAD, which triggers release.yml: tests, then TestPyPI, then PyPI.
⎿ commit 5d439fc+dirty · 1 file changed, 1 insertion(+), 1 deletion(-)

## 2026-12-12 13:21 — [note] verify: 1/1 criteria passed (commit `614a146`)

- PASS: Version 0.1.0 installs from PyPI in a clean venv and the RE…

## 2026-12-12 13:21 — [completion] relativity-playground 0.1.0 published on TestPyPI and PyPI

Release run 48984679510 succeeded: build 19s, testpypi 18s, pypi 22s, with digital attestations. Criterion 3 verify PASS: installs from PyPI in a clean uv venv. The README example prints 4.28 / 0.60 / 21.2 28.6.
Remaining: criterion 4 (docs live on GitHub Pages, manual) waits for the repo to go public. That is the user's decision (2026-12-11 17:12).
Annotation, non-blocking: actions/checkout, upload/download-artifact v4 and setup-uv v5 target Node 20, which is deprecated and forced onto Node 24.
⎿ commit 614a146+dirty · 2 files changed, 6 insertions(+), 2 deletions(-)

## 2026-12-12 13:35 — [decision] Keep the SPEC open until the repo is public

User (2026-12-12 13:28), answering what to do with criterion 4: "Leave the SPEC open (Recommended)". The SPEC stays active on feat/lib-docs-release. When the user makes the repo public: check that docs.yml deploys Pages, collect the manual evidence, close, then open the PR and merge. Other work proceeds on its own branches off main.
⎿ commit 2f3aa82

## 2026-12-12 14:30 — [note] Paused: criterion 4 (docs on GitHub Pages) waits for the repo going public; PR #7 merged with the SPEC active, user chose pause (2026-12-12 14:30: "pode pausar a SPEC")
