# Task 3.0: Inputs: destination, speed slider with stops, trip mode and ages

<critical>Read main.md and techspec.md in this folder (no prd.md: main.md is the requirements document); without that reading the task is invalid</critical>

## Overview

Interactive controls that edit ScenarioState: preset/custom destination, Radix speed slider with labelled stop buttons, one-way/round-trip toggle revealing the ages.

<skills>
### Standard Skills Compliance

Project skills: sdd-* pipeline only; no UI-specific skill installed. Follow docs/CONSTITUTION.md (P-1…P-7) and the lint rule i18next/no-literal-string.
</skills>

<requirements>
AC-2 (slider reaches 99.9999%, γ shown), AC-4 inputs (ages default 20).
</requirements>

## Subtasks

- [x] 3.1 DestinationPicker.tsx (Radix ToggleGroup + custom value + ly/km select) (2026-12-11 16:20, commit `2370676`)
- [x] 3.2 SpeedSlider.tsx (Radix Slider 0–1000 via scale.ts, live % readout, stop buttons) (2026-12-11 16:20, commit `2370676`)
- [x] 3.3 TripModeToggle.tsx + age inputs (round trip only) (2026-12-11 16:20, commit `2370676`)
- [x] 3.4 Playwright test tagged near-c (max position → 99.9999%, γ equals the vector value) (2026-12-11 16:20, commit `2370676`)
- [x] 3.5 Playwright url-state: changing an input updates the URL WITHOUT adding a history entry (moved from 2.0 — needs an input; see 02_task_review.md M-2) (2026-12-11 16:20, commit `2370676`)
- [x] 3.6 Slider MUST use positionToGapSnapped; custom distance MUST reuse isValidDistance(v, unit) (01_task_review.md L-4) (2026-12-11 16:20, commit `2370676`)

## Implementation Details

See techspec.md § Component Overview, § Data Models (scale, stops).

## Success Criteria

- Every control is keyboard operable and labelled
- Stops set exact gaps; max is gap 1e-6

## Task Tests

- [x] Unit — scale covered in 1.0 (2026-12-11 16:20, commit `2370676`)
- [x] E2E near-c — required (2026-12-11 16:20, commit `2370676`)
- [x] E2E url-state no-new-history — required (3.5) (2026-12-11 16:20, commit `2370676`)

<critical>ALWAYS CREATE AND RUN THE TASK TESTS BEFORE CONSIDERING IT DONE</critical>

## Relevant Files

- web/src/components/space-trip/{DestinationPicker,SpeedSlider,TripModeToggle}.tsx
- web/tests/space-trip.spec.ts
