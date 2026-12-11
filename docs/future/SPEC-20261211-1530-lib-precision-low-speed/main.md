# SPEC-20261211-1530: lib precision low speed

**Status:** draft
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-11 15:30
**Activated:** —
**Completed:** —
**Paused at:** —
**Final commit:** —
**Keywords:** precision, cancellation, time-difference, low-speed, trip-times, test-vectors
**Features:** lib, web/physics
**Branch:** —
**Program:** relativity-playground
**Workspace:** —
**Origin:** review of SPEC-20261211-0904-space-trip-scenario task 1.0 (finding M-3); user chose a new SPEC (2026-12-11)
**Summary:** Compute the Earth − traveler time difference without cancellation, so it stays exact (≤1e-12 relative) at everyday speeds, in the Python library and the TypeScript mirror.

## Goal

`difference = earth − traveler` cancels catastrophically when γ ≈ 1: at 490 km/h the error is 0.15%, at β = 1e-7 it is 1.7% (P-1 says results must be exact). Compute it as `earth · β² / (1 + √(1 − β²))` everywhere.

## Scope

**IN:**
- Python `trip_times`: stable difference (β = 1 − gap, 1 − β² = gap·(2 − gap))
- TypeScript mirror `tripTimes`: same operations
- Regenerate `test-vectors.json` with low-speed cases (β 1e-9…1e-3); mpmath tests for the difference

**OUT:**
- Any UI change (Space Trip reads the difference as is)

## Invariants

- ALWAYS the Python and TS difference agree with the vectors at 1e-9 relative (P-2)

## Implementation

Change one expression in each language; add vectors; nothing user-facing changes.

## Risks

- —

## Success signals

- The Space Trip "clock behind" text at car speed is right to the digits shown.

## Acceptance criteria

- [ ] Python difference matches mpmath (50 digits) within 1e-12 relative for β in 1e-9…0.999 | verify: `cd python && uv run pytest -q -k difference`
- [ ] Vectors are current and include low-speed difference cases | verify: `cd python && uv run python -m relativity_playground.vectors --check`
- [ ] TypeScript mirror passes all vectors | verify: `cd web && npx vitest run src/physics`
