# Program: spacetime-fabric

**Owner:** @aliothbl

Spacetime Fabric add-on scenario, from `docs/spacetime-fabric-spec.md` (user, 2026-12-11). Physics first (library → TypeScript mirror), then the three milestones. Milestone 1 reuses the "Why?" drawer from the relativity-playground program (space-trip-explain-tour).

- SPEC-20261211-1832-lib-curvature | depends on: SPEC-20261211-0903-lib-special-v01
- SPEC-20261211-1832-web-curvature-mirror | depends on: SPEC-20261211-1832-lib-curvature, SPEC-20261211-0904-web-physics-mirror
- SPEC-20261211-1832-fabric-real-shape | depends on: SPEC-20261211-1832-web-curvature-mirror, SPEC-20261211-0904-space-trip-explain-tour
- SPEC-20261211-1832-fabric-analogy-view | depends on: SPEC-20261211-1832-fabric-real-shape
- SPEC-20261211-1832-fabric-light-orbits | depends on: SPEC-20261211-1832-fabric-real-shape
