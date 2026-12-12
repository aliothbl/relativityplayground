# Review: Task 02 - Launch panel

**Reviewer:** AI Code Reviewer
**Date:** 2026-12-12
**Task file:** 02_task.md
**Review cycle:** 2/3
**Status:** APPROVED

## Summary

Commit d2b3548 addresses every cycle 1 finding. It touches `launch.ts`, `LaunchPanel.tsx`, `en.json`, `fabric.test.ts`, `fabric-launch.spec.ts` and `docs/features/web/scenarios.md`.

- **Rounding at the surface is gone.** `marblePath` now sets the periapsis to exactly d when f ≥ 1, because the launch point is an apsis.
- **Outcomes decided by relativity are flagged.** A new `MarblePath.exact` marks them. They get their own copy, and the Newton note and the orbit caveat are not shown for them.
- **The speed is labelled as Newton's circular speed.**
- **Screen readers hear the outcome once per Launch,** from an sr-only live region that is always mounted.

I re-ran the scratchpad probe of `marblePath` over every preset at the slider's end, f = 0.3 … 1.8. It is a throwaway vitest run that touches no repo file:
- Earth, Sun and white dwarf: f < 1 hits, 1 ≤ f < √2 orbits (full 361-point ellipse), f ≥ √2 escapes, with periapsis − R = 0 in every case.
- Neutron star (start at 3 r_s): f ≤ 1.2 hits by the exact rule and is drawn as a fall; f = 1.4 orbits; f ≥ 1.45 escapes.

Nothing flips on rounding any more.

The gates at d2b3548 were reported by the caller: check 0 errors, lint clean, vitest 685, Playwright 75/75. The working tree is clean at d2b3548, so I did not rerun them.

### Cycle 1 findings: status

| Finding | Status | Evidence |
|---|---|---|
| H1: surface-launch outcome decided by rounding | Resolved | `launch.ts:226`: `periapsis = f >= 1 ? d : p / (1 + e)`. The probe above confirms it. The new unit test runs every star preset at t = 1, f = 0.3 … 1.8, and asserts hits / orbit with 361 points / escape and `periapsis === d` for f ≥ 1. The e2e covers the Sun surface at f = 1.2 as an orbit. |
| H2: marble copy contradicts the exact-GR outcomes | Resolved | `exact` is true for a black-hole capture and for a `reaches`-only surface hit. Both have `caveat: false`. The panel shows `fabric_launch_hits_exact`, which says relativity decided it, and drops the Newton note when `exact` is set. The speed label and value now say "Newton's circular" speed. The note is reworded to "The path is drawn with Newton's gravity…", which is true wherever it still appears. The e2e asserts no caveat and no note for the neutron-star hit and the black-hole capture. |
| M1: stale feature doc | Resolved | `scenarios.md` now states `minDistance` = max(R, 3 r_s) for marbles, the `reaches` / `exact` rule, the apsis gotcha, the Newton label, the live region and the new e2e cases. |
| M2: e2e gap for the changed marble outcomes | Resolved | A new test covers the neutron star at `ld=1&lf=1` (hits, relativity copy, no caveat or note), the black hole at `ld=1&lf=1` (captured, no caveat), the Sun surface at `lf=1.2` (orbit) and the announcement. |
| L1: Why? copy says the bend is always enlarged | Resolved | The copy now reads "Far from compact objects the path is drawn with the bend enlarged…". |
| L2: unused `fabric_launch_outcome` | Resolved | Removed. |
| L3: stale `data-complete` before the draw | Resolved | `setDrawing(true)` runs in the click handler (when reduced motion is off), so the attribute is false in the same commit that mounts the path. The reduced-motion branch resets it. |
| L4: live region | Resolved | The `<p className="sr-only" aria-live="polite">` is always mounted and set once per Launch. The visible list no longer has `aria-live`. |
| L5: slider edits create the launch | Kept, intended | Judged below. |

### Intentional choices (caller asked for a judgement)

1. **A surface launch with f < 1 hits at once, and its path is only the start point.** I accept this. A tangential launch below circular speed from the surface is at its apoapsis, so it moves inward immediately and hits. "Hits the surface." with the start marker is the correct outcome. Any longer drawn path would be invented. `sweep(radius)` returns the start plus the bisected crossing right next to it, so nothing misleading is drawn. The unit test pins the outcome.
2. **L5: slider edits are shareable state.** I accept this. It matches the other fabric controls, which all write the URL as they change. The panel stays consistent because the outcome text always matches the path drawn, and Launch adds the animation and the announcement.

## Files Reviewed

| File | Status | Findings |
|------|--------|----------|
| web/src/scenarios/fabric/launch.ts | ✅ OK | 0 |
| web/src/components/fabric/LaunchPanel.tsx | ✅ OK | 1 Low |
| web/src/i18n/en.json | ✅ OK | 1 Low |
| web/src/scenarios/fabric/fabric.test.ts | ✅ OK | 0 |
| web/tests/fabric-launch.spec.ts | ✅ OK | 0 |
| docs/features/web/scenarios.md | ✅ OK | 0 |
| web/src/components/fabric/SpacetimeFabric.tsx, FabricWhy.tsx, web/src/scenarios/fabric/labels.ts | ✅ OK (unchanged since cycle 1) | 0 |

## Findings

### 🔴 Critical

No critical findings.

### 🟠 High

No high findings.

### 🟡 Medium

No medium findings.

### 🟢 Low

**L1. Pressing Launch twice with the same outcome is announced only once.** `LaunchPanel.tsx:239`: `setAnnounced(text)` with identical text does not change the DOM, so the live region stays silent the second time. If you want a repeat Launch to be heard, clear the text and then set it (for example, append a zero-width counter, or set it to "" first). This is optional.

**L2. Apostrophe style is mixed in the launch messages.** `en.json`: the new strings use ’ ("Newton’s"), while `fabric_launch_marble_note`'s neighbours and `fabric_why_light` use ' ("Eddington's"). The mix predates this commit, so this is cosmetic only.

## ✅ Positive Highlights

- The H1 fix is analytic rather than a tolerance. Because the launch point is an apsis, the periapsis is exactly d for f ≥ 1, which removes the class of bug instead of moving the threshold.
- `exact` makes the split between Newton and relativity explicit in the data model. The panel copy follows from it, with no guesswork in the UI.
- The new unit test sweeps every star preset across the whole speed range. The e2e pins the three physically interesting marble cases with the exact copy and caveat assertions.
- The accessibility of the announcement is improved properly: an always-mounted region, announced once per Launch, with nothing re-announced on every slider step.
- The feature doc records the apsis gotcha for future work.

## Standards Compliance

Standards source: CLAUDE.md, docs/RULES.md, techspec.md, repo ESLint/Prettier (print-width 120) and the established style of `web/src/components/fabric/*`.

| Standard | Status |
|----------|--------|
| Project code conventions (React islands, Radix, Paraglide messages, Tailwind dark variants) | ✅ |
| Lint / format | ✅ (caller: clean at d2b3548) |
| TypeScript strictness (no `any`, typed props) | ✅ |
| SPEC invariant (angle = library value) | ✅ |
| Physics copy consistent with the launch core | ✅ |
| Accessibility (axe, keyboard, reduced motion, live region) | ✅ |
| Feature doc (R.7 living memory) | ✅ |
| Tests | ✅ (vitest 685, Playwright 75/75 per caller) |

## Recommendations

1. Optional: make a repeated Launch re-announce (L1).
2. Optional: unify the apostrophes in the fabric messages (L2).

## Verdict

**APPROVED.** All cycle 1 findings are resolved, and I accept both intentional choices. Task 2.0 meets AC-1, the 1.75″ at the Sun, and AC-2: a marble orbits, and with reduced motion the final path is drawn at once. It is consistent with the 2bbfdd9 launch core. The two Low items are optional and do not block ticking the task.
