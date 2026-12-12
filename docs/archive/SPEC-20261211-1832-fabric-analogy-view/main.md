# SPEC-20261211-1832: fabric analogy view

**Status:** done
**Size:** M
**Owner:** @aliothbl
**Created:** 2026-12-11 18:32
**Activated:** 2026-12-11 21:10
**Completed:** 2026-12-11 22:09
**Paused at:** —
**Final commit:** `c4aadbf`
**Keywords:** spacetime-fabric, analogy, rubber-sheet, newtonian-potential, multiple-objects, compare
**Features:** web/scenarios
**Branch:** feat/fabric-analogy-view
**Program:** spacetime-fabric
**Workspace:** inline
**TechSpec:** techspec.md
**Tasks:** tasks.md
**Origin:** `docs/spacetime-fabric-spec.md` (user, 2026-12-11 18:30)
**Summary:** Milestone 2 of Spacetime Fabric: the labelled rubber-sheet Analogy view with up to 3 draggable objects and a toggle to compare with the Real shape.

## Goal

Give people the familiar picture too, clearly labelled as an analogy, and let them compare it with the real geometry. Source: `docs/spacetime-fabric-spec.md` § User experience 5, Physics (Analogy view), Milestone 2.

## Scope

**IN:**
- Analogy view: z = −k Σ Mᵢ / √(rᵢ² + ε²) over up to 3 objects (k = exaggeration, ε softening), visibly labelled "analogy".
- Add / remove / drag up to 3 objects; wells overlap.
- Toggle Analogy ↔ Real shape (Real shape keeps one object; the toggle explains why).
- View mode and object positions in the URL state.
- Launch: link Spacetime Fabric from the home page and drop the page's `noindex` (user 2026-12-11 19:46: "esperar" — milestone 1 ships together with this view).
- "Why?" drawer section on where the rubber sheet misleads (gravity explaining gravity; space vs time curvature).

**OUT:**
- Exact multi-body GR (out of scope of the feature). Light/orbits.

## Invariants

- ALWAYS the Analogy view is labelled as a visual aid, never as real geometry.

## Implementation

Potential function lives in `web/src/scenarios/fabric/` (presentation, not physics), unit-tested for symmetry and softening.

### Data model

| Entity | Fields / change |
|---|---|
| FabricState | + view mode, + objects[≤3] positions/masses |

## Risks

- Users read the analogy as real — mitigation: label + drawer + compare toggle.

## Success signals

- Testers can say why the rubber sheet is only an analogy (source "Done when").

## Acceptance criteria

- [x] Up to 3 objects can be placed and dragged; wells overlap (2026-12-11 22:09, commit `c4aadbf`, verify: exit 0) | verify: `cd web && npx playwright test fabric --grep analogy`
- [x] The toggle switches views and the URL restores the chosen view (2026-12-11 22:09, commit `c4aadbf`, verify: exit 0) | verify: `cd web && npx playwright test fabric --grep view-toggle`
- [ ] 5 testers can explain in their own words why the rubber sheet is only an analogy | evidence: manual @aliothbl [accepted-incomplete: "Aceita incompleto, testo depois do merge" 2026-12-11 21:55]

## Open questions (user decisions, from the source spec)

- Where does it live: its own scenario in the menu, or a tab inside the gravity scenario?
- Spinning objects (Kerr, frame dragging): ever in scope? (different, harder model)
- Ship milestone 1 alone, or wait for the Analogy view?
