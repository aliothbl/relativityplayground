# Task 2.0: Page, island skeleton, messages and URL sync

<critical>Read main.md and techspec.md in this folder (no prd.md: main.md is the requirements document); without that reading the task is invalid</critical>

## Overview

The /<locale>/space-trip/ page with the SpaceTrip island holding state, syncing it to the URL and restoring it on load; all scenario text in en.json; home links to it.

<skills>
### Standard Skills Compliance

Project skills: sdd-* pipeline only; no UI-specific skill installed. Follow docs/CONSTITUTION.md (P-1…P-7) and the lint rule i18next/no-literal-string.
</skills>

<requirements>
AC-3 (URL state). P-3 (no literal strings), P-4.
</requirements>

## Subtasks

- [x] 2.1 Add scenario messages to web/src/i18n/en.json; update home_intro and add the home link (2026-12-11 15:41, commit `4669303`)
- [x] 2.2 web/src/pages/[locale]/space-trip/index.astro with Base layout and <SpaceTrip client:load locale> (2026-12-11 15:41, commit `4669303`)
- [x] 2.3 SpaceTrip.tsx: state from decodeState(location.search), history.replaceState(encodeState) on change (2026-12-11 15:41, commit `4669303`)
- [x] 2.4 Playwright test tagged url-state (load a URL → inputs and results restored) (2026-12-11 15:41, commit `4669303`)

## Implementation Details

See techspec.md § Component Overview, § Key Decisions (islands import Paraglide, replaceState).

## Success Criteria

- Page builds and renders at 360 px
- Changing state updates the URL without new history entries
- Reloading the URL restores the same state

## Task Tests

- [x] Unit tests — state codec already covered in 1.0 (2026-12-11 15:41, commit `4669303`)
- [x] Integration — island with codec via E2E (2026-12-11 15:41, commit `4669303`)
- [x] E2E url-state — required (2026-12-11 15:41, commit `4669303`)

<critical>ALWAYS CREATE AND RUN THE TASK TESTS BEFORE CONSIDERING IT DONE</critical>

## Relevant Files

- web/src/pages/[locale]/space-trip/index.astro
- web/src/components/space-trip/SpaceTrip.tsx
- web/src/i18n/en.json
- web/src/pages/[locale]/index.astro
- web/tests/space-trip.spec.ts
