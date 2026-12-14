# Journal — SPEC-20261214-1115

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-14 17:55
**Where I am:** DONE — 5/5 criteria [x]; delivery 3A is public on production. Closing on close/lab-3a-launch.
**Next step:** next program node SPEC-20261214-1115-lab-simultaneity (delivery 3B, module 3).
**Last decision:** pause → merge #52 → production verify → resume → close (R.2).
**Current blocker:** none
**On resume, read:** digest.md; docs/features/web/scenarios.md (delivery 3A paragraph)

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | fps + reduced-motion tests, hydration fix | done | 2026-12-14 17:15 |
| 2 | review kit, publication prepared | done | 2026-12-14 17:25 |
| 3 | owner review + fix + sign-off | done | 2026-12-14 17:41 |
| 4 | merge, production check, close | done | 2026-12-14 17:55 |

### Confirmed facts / Likely inferences / Open questions
- fact: production shared-link e2e (4) pass; option CSS served; owner confirmed the combo is readable.
- question: none.

### Key user answers
- 2026-12-14 17:39 "Aprovo física e textos em en/pt/es".
- 2026-12-14 17:41 "Aprovo a usabilidade".
- 2026-12-14 17:53 "Ya funciona, puedes cerrar el SPEC".

### Failed attempts
- Owner checked the combo before the deploy finished ("La combo sigue con el fondo negro") → fine after deploy.

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-14 16:58 — [activation] SPEC activated (branch feat/lab-3a-launch, base main)

## 2026-12-14 17:21 — [note] verify: 2/3 criteria passed (commit `478ef50`)

- PASS: Every reference case of the delivery passes in Python and T…
- PASS: 60 fps on the mid-range Android profile and reduce-motion w…
- FAIL: Every scene of the delivery opens correctly from a shared l…

## 2026-12-14 17:22 — [discovery] Shared links hit React hydration error #418

Opening /lab/train-light/ or /lab/light-clock/ with a state query logged Minified React error #418: the islands decoded location.search in the first render, so the client tree differed from the server HTML and React re-rendered the root (seen as "element not attached" in the fps test). Fix: shared hook web/src/lab/engine/useLabUrl.ts — render the defaults first (same as SSR), decode the URL in a mount effect (the scenarios' pattern), write the URL only after that. TrainLight, LightClock and LabDemo use it. Regression e2e "3A-url-hydration" (no pageerror on three shared links).
⎿ commit 478ef50+dirty · 19 files changed, 482 insertions(+), 143 deletions(-)

## 2026-12-14 17:22 — [note] 3A gates prepared; waiting for owner review

fps: tests "3A-fps" (×4 CPU throttling) — train-light and light-clock median 59.9 fps. "3A reduced-motion" covers both modules. Reference cases: pytest test_kinematics 51 passed, vitest kinematics 31 passed. Publication prepared on the branch (merge only after owner sign-off): noindex removed from /lab/, /lab/train-light/, /lab/light-clock/; home section "Want to understand why?" + home-lab-link (home_lab_* in en/pt/es); e2e "3A-public". Review kit: evidence/review-kit.md (checklist per screen, physics table) and evidence/strings-3A.md (127 strings en|pt|es).
⎿ commit 478ef50+dirty · 19 files changed, 487 insertions(+), 143 deletions(-)

## 2026-12-14 17:39 — [decision] Review fix 1: dark-theme select popups unreadable

Owner (2026-12-14 17:38, screenshot of the lab's "Animation speed" combo): "Ao abrir esta combo o fundo fica preto e não da para ver o numero"; then "O mesmo com a combo do idiomma". Cause: every <select> is bg-transparent, so the native option list had no explicit colors in the dark theme. Fix in web/src/styles/global.css: `select option` gets paper/ink, swapped under html[data-theme="dark"] — covers every select on the site (lab rate, language, unit pickers). e2e "3A dark-select" checks computed option colors in dark for lab-rate and language-select.
⎿ commit c0c2ff0+dirty · 2 files changed, 33 insertions(+)

## 2026-12-14 17:40 — [decision] Owner signed off physics and texts (criterion 3)

Owner 2026-12-14 17:39: "Aprovo física e textos em en/pt/es". Review produced one fix (dark-theme select popups, logged 17:38); no text or physics changes requested. Criterion 3 [x]. Remaining: usability approval (criterion 4), then merge → production shared-link check (criterion 5).
⎿ commit 6f28d87+dirty · 1 file changed, 1 insertion(+), 1 deletion(-)

## 2026-12-14 17:41 — [decision] Owner approved usability (criterion 4); pausing to merge for the production check

Owner 2026-12-14 17:41: "Aprovo a usabilidade". Criterion 4 [x]. Criterion 5 needs the merged build on production (shared links + hydration fix), but main cannot hold an active SPEC (R.2): same sequence as i18n-en-unprefixed — pause on this branch → merge PR #52 (publishes the lab) → verify against production → resume on a close/ branch → close.
⎿ commit 6f28d87+dirty · 2 files changed, 8 insertions(+), 3 deletions(-)

## 2026-12-14 17:41 — [note] Paused: merge PR #52 to production so criterion 5 (shared links on production) can be verified; resume on close/lab-3a-launch

## 2026-12-14 17:54 — [unblock] Resumed (resume)

## 2026-12-14 17:54 — [note] verify: 1/1 criteria passed (commit `11c2996`)

- PASS: Every scene of the delivery opens correctly from a shared l…

## 2026-12-14 17:55 — [completion] Delivery 3A public; owner confirmed the select fix

PR #52 merged (11c2996) and deployed: lab trail and modules 1–2 indexed, home links to the lab. Owner 17:48 "La combo sigue con el fondo negro" was before the deploy finished; after deploy the option CSS is served and the owner confirmed 17:53: "Ya funciona, puedes cerrar el SPEC". Criterion 5: BASE_URL=production lab --grep url → 4 passed (incl. 3A-url-hydration). Feature docs updated (web/scenarios delivery 3A paragraph, web/i18n).
⎿ commit 11c2996+dirty · 7 files changed, 5 insertions(+), 348 deletions(-)
