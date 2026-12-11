# Task 5.0: Launch animation with Earth and Traveler clocks

<critical>Read main.md and techspec.md in this folder (no prd.md: main.md is the requirements document); without that reading the task is invalid</critical>

## Overview

LaunchView: Launch button, ship moving along an SVG track and two clocks counting up together with Motion; reduced motion shows results at once.

<skills>
### Standard Skills Compliance

Project skills: sdd-* pipeline only; no UI-specific skill installed. Follow docs/CONSTITUTION.md (P-1…P-7) and the lint rule i18next/no-literal-string.
</skills>

<requirements>
AC-6 (reduced motion), main.md scope (Launch animation).
</requirements>

## Subtasks

- [x] 5.1 Install motion; LaunchView.tsx with ship track (2026-12-11 16:50, commit `dc85a0c`)
- [x] 5.2 Clock.tsx (SVG dial + digital readout, capped sweep for huge values) (2026-12-11 16:50, commit `dc85a0c`)
- [x] 5.3 Reveal results at animation end; immediate under prefers-reduced-motion (2026-12-11 16:50, commit `dc85a0c`)
- [x] 5.4 Playwright test tagged reduced-motion (2026-12-11 16:50, commit `dc85a0c`)

## Implementation Details

See techspec.md § Key Decisions (results eager, Launch presentation only), § Known Risks.

## Success Criteria

- Animation lasts about 3 s and never blocks input
- Reduced motion: no animation, results visible immediately

## Task Tests

- [x] Unit — n/a (presentation) (2026-12-11 16:50, commit `dc85a0c`)
- [x] E2E reduced-motion — required (2026-12-11 16:50, commit `dc85a0c`)

<critical>ALWAYS CREATE AND RUN THE TASK TESTS BEFORE CONSIDERING IT DONE</critical>

## Relevant Files

- web/src/components/space-trip/{LaunchView,Clock}.tsx
- web/package.json
- web/tests/space-trip.spec.ts
