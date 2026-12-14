# Journal — SPEC-20261213-1734

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-14 10:59
**Where I am:** start — nothing done yet
**Next step:** <first concrete step>
**Last decision:** —
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | <phase> | pending | 2026-12-14 09:47 |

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

## 2026-12-14 09:47 — [activation] SPEC activated (branch feat/i18n-en-unprefixed, base main)

## 2026-12-14 10:37 — [decision] One [...locale] route tree; English unprefixed

Implementation choice left open by the contract ("decide at activation"): one rest-param route tree src/pages/[...locale]/ with getStaticPaths = localeStaticPaths (en → locale undefined → /, /space-trip/…; pt/es → /pt/…, /es/…), astro i18n prefixDefaultLocale: false. Rejected: a duplicated unprefixed tree (5 extra page files to keep in sync). The separate root page is gone: the en home carries the detection script through Base's new head slot; root_title/root_continue messages removed (430 messages). Manifest endpoint moved into the same tree (en at /manifest.webmanifest, start_url /). Old URLs: web/public/_redirects `/en / 301` + `/en/* /:splat 301`. Switcher options carry build-time data-href instead of a client-side regex.
⎿ commit 5f320ec+dirty · 43 files changed, 364 insertions(+), 289 deletions(-)

## 2026-12-14 10:37 — [completion] Unprefixed English implemented; suites green

lib/locales.ts: localePrefix, localeHref, localeStaticPaths; localizedPath only strips a real locale segment (legacy /en too). Base: canonical/og:url own path, hreflang en + x-default → unprefixed English page, links via localeHref. Tests: every /en/ path in specs + playwright webServer url + lighthouserc moved to unprefixed; new e2e en-unprefixed (criterion 1: canonical/og:url/hreflang ×3 languages, no /en links, /en/x not built locally or 301 with Location+query when BASE_URL, manifest, combo en→es→pt→en keeps page+query) and root-detect (criterion 3: pt/es first visit, de/en stay, remembered en/es/pt win, query kept, detection only at /). Vitest 1107, Playwright 127 + 3 skipped, astro check 0 errors, lint 0, Lighthouse gate pass. Feature docs i18n/shell/scenarios/infra + web/README updated; DEC-20261214-en-unprefixed amends DEC-20261213-1445-language-in-url.
Criterion 2 (production 301) can only pass after merge + deploy.
⎿ commit 5f320ec+dirty · 43 files changed, 369 insertions(+), 289 deletions(-)

## 2026-12-14 10:40 — [note] verify: 3/4 criteria passed (commit `d104171`)

- PASS: English pages answer at unprefixed paths with canonical/og:…
- FAIL: Every old /en/ URL (with a query) answers 301 to the same p…
- PASS: The root sends a first-time Portuguese or Spanish browser t…
- PASS: Full suites, lint and the Lighthouse gate stay green | veri…

## 2026-12-14 10:58 — [note] Preview check: 301s work; e2e green against BASE_URL

Branch preview (feat-i18n-en-unprefixed…workers.dev): /en/space-trip/?v=1&d=mars → 301 Location /space-trip/?v=1&d=mars; /en/ and /en → /; /en/manifest.webmanifest → /manifest.webmanifest; /og/en/space-trip.png still 200. BASE_URL=<preview> playwright i18n+smoke: first run hit test timeouts only (en-unprefixed 15 network page loads > 30 s; root-detect /space-trip/ hydration > 5 s; es-public 10 pages); raised test.setTimeout to 120 s on the three loop tests and 20 s on the root-detect hydration wait — then 9 passed remote, 127 passed local, lint 0. Behaviour unchanged.
⎿ commit d104171+dirty · 3 files changed, 16 insertions(+), 5 deletions(-)

## 2026-12-14 10:59 — [note] Paused: Merge to deploy: criterion 2 (production 301 for /en/ URLs) can only be verified after the code is live; already proven on the branch preview. Resume right after the deploy to verify it and close (same sequence as SPEC i18n-es).
