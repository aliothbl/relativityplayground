# Task 6.0: Accessibility and 360 px pass, full scenario suite

<critical>Read main.md and techspec.md in this folder (no prd.md: main.md is the requirements document); without that reading the task is invalid</critical>

## Overview

Axe scan and layout fixes so the scenario has no serious/critical violations and no horizontal scroll at 360×740; the whole space-trip suite and existing checks green.

<skills>
### Standard Skills Compliance

Project skills: sdd-* pipeline only; no UI-specific skill installed. Follow docs/CONSTITUTION.md (P-1…P-7) and the lint rule i18next/no-literal-string.
</skills>

<requirements>
AC-5 (360 px, axe), all ACs re-verified.
</requirements>

## Subtasks

- [x] 6.1 Install @axe-core/playwright; Playwright test tagged a11y (2026-12-11 16:56, commit `46ee368`)
- [x] 6.2 Fix any violations and overflow at 360 px (2026-12-11 16:56, commit `46ee368`)
- [x] 6.3 Run lint, check, unit and full e2e; update web/README.md if needed (2026-12-11 16:56, commit `46ee368`)

## Implementation Details

See techspec.md § E2E Tests.

## Success Criteria

- axe: zero serious/critical violations
- No horizontal scroll at 360 px
- All six acceptance-criteria tests pass

## Task Tests

- [x] Unit — full suite (2026-12-11 16:56, commit `46ee368`)
- [x] E2E — full space-trip suite + smoke (2026-12-11 16:56, commit `46ee368`)

<critical>ALWAYS CREATE AND RUN THE TASK TESTS BEFORE CONSIDERING IT DONE</critical>

## Relevant Files

- web/tests/space-trip.spec.ts
- web/package.json
- web/src/components/space-trip/*
