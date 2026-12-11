# Journal — SPEC-20261211-0904

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-11 13:41
**Where I am:** phases 1–5 done; criteria 1,2,3,5 verified [x]; waiting on the user for criterion 4 (Cloudflare Pages deploy)
**Next step:** user connects Cloudflare Pages (settings in web/README.md); then check criterion 4 with --evidence, features docs, completion, close, merge PR
**Last decision:** —
**Current blocker:** criterion 4 is manual evidence + outward action (Cloudflare account)
**On resume, read:** this SPEC main.md; docs/CONSTITUTION.md (P-3, P-5, P-6)

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | Astro+TS+React+Tailwind skeleton in web/, npm | done | 2026-12-11 12:39 |
| 2 | Paraglide i18n (web/src/i18n/en.json), /en/ routing, root redirect, Intl helper | done | 2026-12-11 12:39 |
| 3 | Layout + light/dark theme (persisted, no flash), 360px | done | 2026-12-11 12:39 |
| 4 | ESLint no-literal-string, astro check, Vitest, Playwright smoke | done | 2026-12-11 12:39 |
| 5 | web CI job + Cloudflare Pages config; manifest commands incl. web | done | 2026-12-11 12:39 |
| 6 | Verify; STOP for manual criterion 4 (Cloudflare deploy = outward action) | pending | 2026-12-11 11:33 |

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

## 2026-12-11 11:33 — [activation] SPEC activated (branch feat/web-scaffold, base main)

## 2026-12-11 12:39 — [note] verify: 4/4 criteria passed (commit `64bf1ed`)

- PASS: Type check and build pass | verify: `cd web && npm ci && np…
- PASS: Lint passes, including the no-literal-string rule | verify:…
- PASS: Smoke: `/` redirects to `/en/`, page renders at 360×740 wit…
- PASS: Manifest `commands` (test, typecheck, lint, dev, e2e) are f…

## 2026-12-11 12:39 — [blocker] Criterion 4 needs the user's Cloudflare account (Pages Git integration)

⎿ commit 64bf1ed+dirty · 2 files changed, 20 insertions(+), 13 deletions(-)

## 2026-12-11 13:37 — [discovery] Preview URL live; smoke 4/4 on it after waiting for hydration

Preview https://feat-web-scaffold-relativityplayground.alioth-latour.workers.dev: / → 301 /en/, /en/ 200, no Set-Cookie; Playwright smoke 4/4 with BASE_URL.
Deploy target is Cloudflare Workers static assets (web/wrangler.jsonc), not Pages: the dashboard's current flow is Workers Builds. Needed previews {} (wrangler preview), workers_dev/preview_urls, and a one-time manual enable of workers.dev + Preview URLs (error 1042 before).
Gotcha: clicks before astro-island hydration are lost on real networks; tests must wait for astro-island[ssr] count 0.
Production workers.dev currently answers "Hello world" (main has no site yet) — the push-to-main half of criterion 4 can only be observed after merging PR #3.
⎿ commit c3ce907

## 2026-12-11 13:38 — [decision] Criterion 4 split: PR preview here; main deploy moves to phase1-launch

User chose "Dividir el criterio (Recommended)" (2026-12-11): criterion 4 becomes "A PR gets a working Cloudflare preview URL"; "a push to main deploys the site" moves to SPEC-20261211-0904-phase1-launch as a new criterion (production can only be observed after merging PR #3). Production will also be checked right after the merge and logged here.
⎿ commit 53a28db+dirty · 2 files changed, 2 insertions(+), 1 deletion(-)

## 2026-12-11 13:41 — [completion] Web scaffold delivered: Astro 7 + TS site in web/, Paraglide i18n, theme, lint/check/unit/smoke, web CI, Cloudflare Workers deploy with PR previews

⎿ commit 53a28db+dirty · 3 files changed, 8 insertions(+), 2 deletions(-)
