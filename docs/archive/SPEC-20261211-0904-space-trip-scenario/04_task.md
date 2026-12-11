# Task 4.0: Results card, relatable comparison and twin ages

<critical>Read main.md and techspec.md in this folder (no prd.md: main.md is the requirements document); without that reading the task is invalid</critical>

## Overview

ResultsCard with Earth time, traveler time, difference, γ and the comparison sentence; TwinAges with aged avatars on round trips.

<skills>
### Standard Skills Compliance

Project skills: sdd-* pipeline only; no UI-specific skill installed. Follow docs/CONSTITUTION.md (P-1…P-7) and the lint rule i18next/no-literal-string.
</skills>

<requirements>
AC-1 (Proxima 99% → 4.28 y / 0.60 y), AC-4 (twin ages and avatars).
</requirements>

## Subtasks

- [x] 4.1 ResultsCard.tsx using computeTrip + formatDuration (2026-12-11 16:40, commit `4b62a17`)
- [x] 4.2 Comparison sentence: birthdays skipped or clock behind (2026-12-11 16:40, commit `4b62a17`)
- [x] 4.3 TwinAges.tsx + Avatar.tsx (four age buckets) (2026-12-11 16:40, commit `4b62a17`)
- [x] 4.4 Playwright tests tagged proxima and twin (2026-12-11 16:40, commit `4b62a17`)

## Implementation Details

See techspec.md § Data Models (TripResult), § Component Overview.

## Success Criteria

- Numbers match web/src/physics for the same state
- All numbers formatted through Intl

## Task Tests

- [x] Unit — compute/duration covered in 1.0 (2026-12-11 16:40, commit `4b62a17`)
- [x] E2E proxima, twin — required (2026-12-11 16:40, commit `4b62a17`)

<critical>ALWAYS CREATE AND RUN THE TASK TESTS BEFORE CONSIDERING IT DONE</critical>

## Relevant Files

- web/src/components/space-trip/{ResultsCard,TwinAges,Avatar}.tsx
- web/tests/space-trip.spec.ts
