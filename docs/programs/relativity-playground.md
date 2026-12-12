# Program: relativity-playground

**Owner:** @aliothbl

Phase 1 (Space Trip MVP), Phase 2 (Gravity Clocks) and Phase 3 (Seeing Relativity) of `docs/product-spec.md`. Phase 4 joins as new nodes when planned.

- SPEC-20261211-0903-lib-special-v01 | depends on: —
- SPEC-20261211-0904-web-scaffold | depends on: —
- SPEC-20261211-0904-lib-docs-release | depends on: SPEC-20261211-0903-lib-special-v01
- SPEC-20261211-0904-web-physics-mirror | depends on: SPEC-20261211-0903-lib-special-v01, SPEC-20261211-0904-web-scaffold
- SPEC-20261211-0904-space-trip-scenario | depends on: SPEC-20261211-0904-web-physics-mirror
- SPEC-20261211-0904-space-trip-explain-tour | depends on: SPEC-20261211-0904-space-trip-scenario
- SPEC-20261211-0904-site-share-donate-pwa | depends on: SPEC-20261211-0904-space-trip-scenario
- SPEC-20261212-1448-site-donate | depends on: SPEC-20261211-0904-space-trip-scenario
- SPEC-20261211-0904-phase1-launch | depends on: SPEC-20261211-0904-lib-docs-release, SPEC-20261211-0904-space-trip-explain-tour, SPEC-20261211-0904-site-share-donate-pwa
- SPEC-20261211-1530-lib-precision-low-speed | depends on: SPEC-20261211-0903-lib-special-v01
- SPEC-20261212-1819-lib-gravity-v02 | depends on: SPEC-20261211-0904-lib-docs-release
- SPEC-20261212-1819-web-gravity-mirror | depends on: SPEC-20261212-1819-lib-gravity-v02
- SPEC-20261212-1819-gravity-clocks-scenario | depends on: SPEC-20261212-1819-web-gravity-mirror
- SPEC-20261212-1819-gravity-gps-story | depends on: SPEC-20261212-1819-gravity-clocks-scenario
- SPEC-20261212-1819-gravity-black-hole-view | depends on: SPEC-20261212-1819-gravity-clocks-scenario
- SPEC-20261212-1819-gravity-explain | depends on: SPEC-20261212-1819-gravity-clocks-scenario
- SPEC-20261212-2101-lib-effects-v03 | depends on: SPEC-20261212-1819-lib-gravity-v02
- SPEC-20261212-2101-web-effects-mirror | depends on: SPEC-20261212-2101-lib-effects-v03
- SPEC-20261212-2101-effects-contraction | depends on: SPEC-20261212-2101-web-effects-mirror
- SPEC-20261212-2101-effects-doppler | depends on: SPEC-20261212-2101-effects-contraction
- SPEC-20261212-2101-effects-aberration | depends on: SPEC-20261212-2101-effects-doppler
- SPEC-20261212-2101-effects-spacetime-diagram | depends on: SPEC-20261212-2101-effects-contraction
