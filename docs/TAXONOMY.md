# TAXONOMY.md — canonical area vocabulary

> Target budget: ≤1,600 bytes. Every feature in `docs/features/` MUST match an area listed here (R.4).
> New area = explicit user confirmation (R.13). Namespaces use `/` (e.g. `api/auth`).
> Line format: `- <area> — one-line definition (forbidden aliases: x→area)`

## Areas

- lib — Python library `relativity-playground` (python/): reference formulas, test vectors, docs site, notebooks, PyPI releases (forbidden aliases: python→lib, pypi→lib)
- web/physics — TypeScript mirror of the formulas and constants, checked against the library's test vectors (forbidden aliases: ts-physics→web/physics)
- web/scenarios — interactive scenarios: Space Trip, Gravity Clocks, visual effects, with their Why? drawers and tours (forbidden aliases: space-trip→web/scenarios, gravity→web/scenarios)
- web/shell — layout, theme, About, share/OG images, donate links, PWA (forbidden aliases: layout→web/shell, pwa→web/shell)
- web/i18n — strings, locale routing, number formatting, translations (forbidden aliases: translations→web/i18n)
- infra — hosting, domains, CI/deploy, analytics (forbidden aliases: ci→infra, deploy→infra)
