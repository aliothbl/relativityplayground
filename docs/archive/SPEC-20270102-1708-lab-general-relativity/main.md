# SPEC-20270102-1708-lab-general-relativity: Lab general relativity

**Porte:** M | **Áreas:** lib, web/physics, web/scenarios, web/i18n | **Branch:** spec/lab-general-relativity | **Base:** main
**Programa:** didactic-lab
**Ordem:** 2
Id na versão antiga: SPEC-20261214-1115-lab-general-relativity

## Pedido

> # lab general relativity
>
> Lab module 7, General relativity: Einstein's elevator: a person in a closed elevator cannot tell rest on Earth from acceleration in space; a light beam crossing it bends in both cases
>
> - **Features:** web/scenarios, web/i18n
> - **Origem:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
> - **Palavras-chave:** lab, module-7, general-relativity, predict-reveal, frame-switch
> - **Depende de SPEC já encerrada:** docs/archive/SPEC-20261214-1115-lab-3b-launch
>
> ## Objetivo
>
> Module 7 of docs/didactic-lab-spec.md on the shared lab engine: question → prediction → reveal → explore, with the frame switch, slow motion and a per-scene link. It must make an enthusiast say "I finally get it".
>
> ## Escopo
>
> **DENTRO:**
> - Page /lab/general-relativity/ (and /pt/, /es/) on the lab engine, listed on the trail page
> - Scene: Einstein's elevator: a person in a closed elevator cannot tell rest on Earth from acceleration in space; a light beam crossing it bends in both cases
> - Shows: the elevator side by side at rest on Earth and accelerating in space, with the same bent beam
> - Shows: a guided predict-and-reveal script that opens the Spacetime Fabric (/spacetime-fabric/) at curved grid and orbits
> - Shows: the GPS question "How far off would GPS be per day without relativity?" before opening the existing GPS story (≈ 10 km)
> - Controls: elevator: Earth / space toggle, acceleration; links into the Fabric and Gravity Clocks with preset URLs
> - Prediction: "How far off would GPS be per day without relativity?" — 10 m / 1 km / 10 km
> - "Why?" drawer (Simple / Curious / Math): Simple: gravity and acceleration look the same from inside; Curious: the equivalence principle; Math: light-bending estimate in the elevator
> - Text description of the animation (screen readers) and reduce-motion still frames
> - Strings in en/pt/es (Claude drafts pt/es; owner reviews in the delivery launch SPEC)
>
> **FORA:**
> - Owner review of the texts and the usability check (delivery launch SPEC)
> - Rebuilding the Fabric or the GPS story (linked, not duplicated)
>
> ## Invariantes
>
> - ALWAYS every scene is a pure function scene(t, params, frame) driven by the shared simulation clock (lab-engine); the two frames come from the Lorentz transformation, never hand-tuned
> - ALWAYS every number shown comes from web/physics (kinematics/special), never a literal
> - NEVER a user-facing string outside the locale JSON files (P-3); en, pt and es in parity
> - ALWAYS the whole scene state is in the URL; NEVER a cookie (P-5)
>
> ## Implementação
>
> Scene module `web/src/lab/general-relativity/` (pure scene functions + presets + URL codec, unit-tested) and an island in `web/src/components/lab/`, both on the lab-engine primitives. Prediction options and answers from the module's message keys.
>
> ### Modelo de dados
>
> | Entity | Fields / change |
> |---|---|
> | `general-relativity` URL state | module params, step (question/predict/reveal/explore), frame, playback rate |
>
> ## Riscos
>
> - Mid-range Android under 60 fps — mitigation: SVG with few nodes, transforms only, measure with the fps e2e harness (tests/fps.spec.ts)
> - Texts over two sentences per screen in pt/es — mitigation: 360 px no-overflow e2e in all three locales
>
> ## Sinais de sucesso
>
> - Visitors who reach the reveal step of module 7 keep exploring (frame switch or slider used) instead of leaving.
>
> ## Critério de aceite
>
> - The scene, prediction flow and frame switch match the spec's numbers in both frames (como se conferia: `cd web && npx playwright test lab --grep general-relativity-scene`)
> - Every state of module 7 round-trips through the URL and a shared link reopens the same scene and step (como se conferia: `cd web && npx playwright test lab --grep general-relativity-url`)
> - Why? with three depths, text description, reduce-motion, no serious axe violations and no horizontal scroll at 360 px in en/pt/es (como se conferia: `cd web && npx playwright test lab --grep general-relativity-a11y`)
> - Full suites and lint stay green (como se conferia: `cd web && npm test && npm run lint && npx playwright test`)

## Contrato

- [x] nova lib/elevator-light-drop: `elevator_light_drop(width, acceleration)` gives how far the floor of a cabin with that constant acceleration rises, in m, while light crosses `width`: a t²/(1+√(1+(at/c)²)) with t = width/c, the exact motion of constant proper acceleration, without cancellation and equal to ½at² in everyday cases; width and acceleration must be finite and ≥ 0; `STANDARD_GRAVITY` = 9.80665 m/s² (exact); both under "Unreleased" in the changelog, version unchanged (suposto)
- [x] nova web/physics/elevator-mirror: `elevatorLightDrop(width, acceleration)` and `STANDARD_GRAVITY` mirror the library and pass its vectors at 1e-9, with the same refusals
- [x] nova web/scenarios/general-relativity-elevator: /lab/general-relativity/ asks what a level light beam does inside a closed cabin at rest on Earth (answer: it bends down) and then shows two cabins side by side, at rest on a planet and accelerating in space, with the same beam; controls: both, planet only or space only, acceleration 1 to 20 m/s² with Moon, Mars and Earth stops, and the frames "from inside" (bent beam, still cabin) and "floating outside" (straight beam, rising cabin)
- [x] nova web/scenarios/general-relativity-enlarged: the cabin is 3 m wide and the drop is drawn 10¹⁵ times larger, as the page says next to the real value (0.49 × 10⁻¹⁵ m on Earth) (suposto)
- [x] nova web/scenarios/general-relativity-stations: after the reveal come two more questions, each with its own prediction, verdict and links: how much light bends at the Sun's edge compared with the elevator alone (twice: 1.75″), opening the Spacetime Fabric with the Sun's curved grid, that light ray and an orbit; and how far off GPS would be per day without relativity (10 m, 1 km or 10 km; the real value is 11.5 km), opening the GPS story with the correction off
- [x] nova web/scenarios/general-relativity-access: module 7 keeps its whole state in the URL, the two extra questions included, describes the picture in text, jumps to the last still on play with reduced motion, has Why? in three depths, holds 55+ fps on the throttled phone profile, has no serious axe violation and no horizontal scroll at 360 px in en/pt/es
- [x] nova web/scenarios/general-relativity-hidden: module 7 is noindex and off the trail until lab-3c-launch (suposto)

## Memória

- lib decisão elevator-exact-hyperbola: the drop is the exact constant-proper-acceleration motion, not ½at², so P-1 holds; the page's math step shows ½at², equal to it to about 30 digits at 20 m/s²
- lib armadilha unreleased-functions: a new function goes under "Unreleased" with the version unchanged; publishing on PyPI is a separate step that needs the owner's ok
- web/scenarios decisão general-relativity-one-model: both cabins draw the same scene() because the equivalence principle says they are the same picture; only the surroundings and labels differ
- web/scenarios decisão general-relativity-sun-half: the elevator's share at the Sun is lightBending / 2; the other half comes from curved space, which is why the elevator alone is not the whole story
- web/scenarios decisão general-relativity-stations-in-params: the two extra questions live in the module params (sa, ss, ga, gs) as answer + shown, so the lab URL codec did not change
- web/scenarios armadilha predict-reveal-test-ids: PredictReveal takes a testId prefix (default "lab"); a second question on the same page needs its own, or its test ids collide
- projeto decisão fluxo-lab-to-scenarios: lab module 7 → Spacetime Fabric and Gravity Clocks through links built with their own encodeState; if a scenario changes its URL format, the links follow and the module's test checks what they open
- web/i18n decisão general-relativity-texts-draft: the lab_gr_* texts in pt and es are drafts until the owner reviews them in lab-3c-launch

## Fora

- Owner review of the texts and the usability check (lab-3c-launch)
- Rebuilding the Fabric or the GPS story: linked, not duplicated
- Publishing a new library version on PyPI

## Fechamento

2027-01-02 17:19 · branch spec/lab-general-relativity · base 9ce9ee3f96

- Contrato: 7 de 7 com prova
- Suíte completa: 1736 testes em 14,2 s (`cd python && uv run pytest -q && cd ../web && npm test`)
- Memória: lib (+elevator-light-drop, decisão elevator-exact-hyperbola, armadilha unreleased-functions); web/physics (+elevator-mirror); web/scenarios (+general-relativity-elevator, +general-relativity-enlarged, +general-relativity-stations, +general-relativity-access, +general-relativity-hidden, decisão general-relativity-one-model, decisão general-relativity-sun-half, decisão general-relativity-stations-in-params, armadilha predict-reveal-test-ids); projeto (decisão fluxo-lab-to-scenarios); web/i18n (decisão general-relativity-texts-draft)
- Desafio: 4 de 5 quebras de propósito percebidas pelos testes
- Revisão: 3 achados
  - [menor] python/src/relativity_playground/kinematics.py:194: with finite but huge inputs the product a*t*t overflows before the division: elevator_light_drop(1e200, 1e200) returns nan and elevator_light_drop(1e160, 1e10) returns inf, while the contract accepts any finite width and acceleration and the real drop never exceeds width (1e155 m with 1 m/s² still works); same expression in web/src/physics/kinematics.ts:162; out of reach of the page (3 m, 1 to 20 m/s²) → corrigido em python/src/relativity_playground/kinematics.py e web/src/physics/kinematics.ts
  - [menor] web/src/components/lab/GeneralRelativity.tsx:408: a link with a fractional pl (?v=1&s=explore&a=1&pl=0.5) is accepted by the codec; shownCabins rounds it and shows only the planet, but p.pl === i is false for the three buttons, so none appears selected → corrigido em web/src/components/lab/GeneralRelativity.tsx
  - [menor] web/src/i18n/en.json:775 (and es.json, pt.json, lab_gr_gps_mistake): "about 300 meters" is a literal in the text, and the SPEC invariant says every number shown comes from web/physics; the same goes for "a million billion times" in lab_gr_enlarged, which keeps its value if ENLARGED changes in scene.ts:79 → corrigido em web/src/components/lab/GeneralRelativity.tsx e web/src/lab/general-relativity/scene.test.ts
- Decidido sem o usuário: lib/elevator-light-drop, web/scenarios/general-relativity-enlarged, web/scenarios/general-relativity-hidden
