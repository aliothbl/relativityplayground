# Feature: projeto

**Keywords:** projeto, princípio, regra geral
**Arquivos principais:**
**Resumo:** O que vale no projeto inteiro.

## Regras vigentes

- **exact-formulas** — (P-1) Exact formulas only, no approximations in displayed results (weak-field forms only where the spec names them); every formula is unit-tested against the reference cases and the shared test vectors, tolerance 1e-9 relative (product spec, 2026-12-11)
- **python-is-reference** — (P-2) The Python library is the reference; the TypeScript module mirrors it, holds no UI code, and fails CI if it drifts from `test-vectors.json` (product spec, 2026-12-11)
- **no-hard-coded-strings** — (P-3) No hard-coded user-facing string: text lives in the i18n message files, numbers go through `Intl.NumberFormat`, layouts tolerate +30% text length, no text in images (product spec, 2026-12-11)
- **state-in-url** — (P-4) Every scenario state lives in the URL; a shared link reproduces exactly what the sender saw (product spec, 2026-12-11)
- **free-no-tracking** — (P-5) Free, no ads, no tracking: no cookies, no consent banner, privacy-friendly analytics only; donations are links, never popups (product spec, 2026-12-11)
- **mobile-first-budget** — (P-6) Mobile-first budget: works in portrait at 360 px, Lighthouse mobile 90+ (performance and accessibility), loads under 2 s on a mid-range phone, works offline after the first visit (product spec, 2026-12-11)
- **store-gap-near-c** — (P-7) Near light speed, store the gap 1 − β and compute 1 − β² as (1 − β)(1 + β); never subtract β² from 1 directly (product spec, 2026-12-11)

## Decisões arquiteturais ativas

- **fluxo-lab-to-scenarios** — lab module 7 → Spacetime Fabric and Gravity Clocks through links built with their own encodeState; if a scenario changes its URL format, the links follow and the module's test checks what they open (SPEC-20270102-1708)
