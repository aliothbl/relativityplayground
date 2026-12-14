# Journal — SPEC-20261214-1115

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-14 16:44
**Where I am:** DONE — 4/4 criteria [x]. Closing on feat/lab-light-clock.
**Next step:** close → PR → merge; next node SPEC-20261214-1115-lab-3a-launch (owner review of modules 1–2 texts + usability, lift noindex).
**Last decision:** scene = bounce events in the platform frame, Lorentz-transformed per frame; counters/γ hidden until the reveal.
**Current blocker:** none
**On resume, read:** digest.md; docs/features/web/scenarios.md (Lab module 2 paragraph)

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | scene.ts + unit tests | done | 2026-12-14 16:21 |
| 2 | LightClock island, page, strings, e2e | done | 2026-12-14 16:40 |

### Confirmed facts / Likely inferences / Open questions
- fact: 0.6c → γ 1.25, 4:5 ticks (platform view), 5:4 (train view); d = 15 m → 8:10.
- fact: Vitest + Playwright green, lint/tsc 0; phone screenshots reviewed (layout fine).
- inference: shell.spec share/donate flakes were a replaceState race; hardened by comparing paths.
- question: none.

### Key user answers
- 2026-12-14 16:16 "Sim, ativa o lab-light-clock".

### Failed attempts
- e2e read tick text right after hydration (got "?") → expect.poll.
- URL test compared x read during the 600 ms frame blend → compare with the computed position.

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-14 16:17 — [activation] SPEC activated (branch feat/lab-light-clock, base main)

## 2026-12-14 16:30 — [note] verify: 3/4 criteria passed (commit `4b4fbcd`)

- PASS: The scene, prediction flow and frame switch match the spec'…
- PASS: Every state of module 2 round-trips through the URL and a s…
- PASS: Why? with three depths, text description, reduce-motion, no…
- FAIL: Full suites and lint stay green | verify: `cd web && npm te…

## 2026-12-14 16:35 — [note] verify: 0/1 criteria passed (commit `4b4fbcd`)

- FAIL: Full suites and lint stay green | verify: `cd web && npm te…

## 2026-12-14 16:39 — [note] verify: 1/1 criteria passed (commit `4b4fbcd`)

- PASS: Full suites and lint stay green | verify: `cd web && npm te…

## 2026-12-14 16:44 — [completion] Module 2 Light clock shipped (noindex)

scene.ts (bounce events Lorentz-transformed per frame, ticks, trails, contraction, triangle; 6 unit tests), LightClock island, /lab/light-clock/ (en/pt/es, noindex), lab_lc_* strings + lab_meters, PageId lab-light-clock, SHIPPED += light-clock (trail test checks module 2 link), speedText/tex moved to components/lab/speedText.ts, primitives Train(top, windows) / Platform(y). e2e light-clock-scene/-url/-a11y pass; all 4 criteria verify PASS. Full-suite runs flaked shell.spec donate/share (page.url() compared while replaceState still normalized the query; pass in isolation) → both now compare pathnames, intent unchanged (restore and no-navigation still asserted).
⎿ commit 4b4fbcd+dirty · 21 files changed, 1291 insertions(+), 74 deletions(-)
