# Program: relativity-playground

**Owner:** @aliothbl

Phase 1 (Space Trip MVP) of `docs/product-spec.md`. Phases 2–4 join as new nodes when planned.

- SPEC-20261211-0903-lib-special-v01 | depends on: —
- SPEC-20261211-0904-web-scaffold | depends on: —
- SPEC-20261211-0904-lib-docs-release | depends on: SPEC-20261211-0903-lib-special-v01
- SPEC-20261211-0904-web-physics-mirror | depends on: SPEC-20261211-0903-lib-special-v01, SPEC-20261211-0904-web-scaffold
- SPEC-20261211-0904-space-trip-scenario | depends on: SPEC-20261211-0904-web-physics-mirror
- SPEC-20261211-0904-space-trip-explain-tour | depends on: SPEC-20261211-0904-space-trip-scenario
- SPEC-20261211-0904-site-share-donate-pwa | depends on: SPEC-20261211-0904-space-trip-scenario
- SPEC-20261212-1448-site-donate | depends on: SPEC-20261211-0904-space-trip-scenario
- SPEC-20261211-0904-phase1-launch | depends on: SPEC-20261211-0904-lib-docs-release, SPEC-20261211-0904-space-trip-explain-tour, SPEC-20261211-0904-site-share-donate-pwa, SPEC-20261212-1448-site-donate
- SPEC-20261211-1530-lib-precision-low-speed | depends on: SPEC-20261211-0903-lib-special-v01
