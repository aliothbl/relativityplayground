# Task 1.0: Scenario core: presets, slider scale, URL state, durations, results

<critical>Read main.md and techspec.md in this folder (no prd.md: main.md is the requirements document); without that reading the task is invalid</critical>

## Overview

Pure TypeScript modules under web/src/scenarios/space-trip/ that hold all Space Trip logic without React, fully unit-tested.

<skills>
### Standard Skills Compliance

Project skills: sdd-* pipeline only; no UI-specific skill installed. Follow docs/CONSTITUTION.md (P-1…P-7) and the lint rule i18next/no-literal-string.
</skills>

<requirements>
AC-1 (Proxima numbers), AC-2 (slider to 99.9999%), AC-3 (URL round-trip), AC-4 (twin ages) at the logic level. Invariants: physics only via web/src/physics; gap-only state (P-7).
</requirements>

## Subtasks

- [x] 1.1 presets.ts: destination presets and speed stops (techspec § Data Models) (2026-12-11 15:33, commit `fd3b1c2`)
- [x] 1.2 scale.ts: positionToGap / gapToPosition, two-segment log scale, stop snapping (2026-12-11 15:33, commit `fd3b1c2`)
- [x] 1.3 state.ts: ScenarioState, DEFAULT_STATE, encodeState / decodeState (v=1, per-field fallback) (2026-12-11 15:33, commit `fd3b1c2`)
- [x] 1.4 duration.ts: formatDuration via Intl (s → million years) (2026-12-11 15:33, commit `fd3b1c2`)
- [x] 1.5 compute.ts: computeTrip(state) → TripResult incl. comparison and ages (2026-12-11 15:33, commit `fd3b1c2`)
- [x] 1.6 Unit tests for each module (techspec § Unit Tests) (2026-12-11 15:33, commit `fd3b1c2`)

## Implementation Details

See techspec.md § Data Models, § Main Interfaces, § Unit Tests.

## Success Criteria

- All five modules exported and typed (astro check 0 errors)
- Unit tests cover every case listed in techspec § Unit Tests and pass
- No React/DOM import in web/src/scenarios/

## Task Tests

- [x] Unit tests (Vitest) — required (2026-12-11 15:33, commit `fd3b1c2`)
- [x] Integration tests — n/a (pure modules) (2026-12-11 15:33, commit `fd3b1c2`)
- [x] E2E — n/a (2026-12-11 15:33, commit `fd3b1c2`)

<critical>ALWAYS CREATE AND RUN THE TASK TESTS BEFORE CONSIDERING IT DONE</critical>

## Relevant Files

- web/src/scenarios/space-trip/{presets,scale,state,duration,compute}.ts
- web/src/scenarios/space-trip/*.test.ts
- web/src/physics/index.ts
