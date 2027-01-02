# SPEC-20270102-1641-lab-starflight: Lab starflight

**Porte:** M | **Áreas:** web/scenarios, web/i18n | **Branch:** spec/lab-starflight | **Base:** main
**Programa:** didactic-lab
**Ordem:** 1
Id na versão antiga: SPEC-20261214-1115-lab-starflight

## Pedido

> # lab starflight
>
> Lab module 6, What the universe looks like near c: a first-person flight through a real star field (Hipparcos/HYG subset, ~9,000 naked-eye stars)
>
> - **Features:** web/scenarios, web/i18n
> - **Origem:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
> - **Palavras-chave:** lab, module-6, starflight, predict-reveal, frame-switch
> - **Depende de SPEC já encerrada:** docs/archive/SPEC-20261214-1115-lab-3b-launch
>
> ## Objetivo
>
> Module 6 of docs/didactic-lab-spec.md on the shared lab engine: question → prediction → reveal → explore, with the frame switch, slow motion and a per-scene link. It must make an enthusiast say "I finally get it".
>
> ## Escopo
>
> **DENTRO:**
> - Page /lab/starflight/ (and /pt/, /es/) on the lab engine, listed on the trail page
> - Scene: a first-person flight through a real star field (Hipparcos/HYG subset, ~9,000 naked-eye stars)
> - Shows: aberration: stars bunch ahead into a "tunnel"
> - Shows: Doppler: ahead blue, behind red, out of the visible range
> - Shows: beaming: ahead much brighter (D⁴), behind almost gone; each effect with its own on/off toggle; "known scene" with a famous constellation
> - Controls: speed, effect toggles, view direction, known-scene mode
> - Prediction: e.g. "At 90% of c, where do the stars appear?"
> - "Why?" drawer (Simple / Curious / Math): Simple: three effects, one cause; Curious: what astronauts would really see; Math: aberration, Doppler factor and D⁴
> - Text description of the animation (screen readers) and reduce-motion still frames
> - Strings in en/pt/es (Claude drafts pt/es; owner reviews in the delivery launch SPEC)
> - Three.js via react-three-fiber with a shader for the three effects; Canvas 2D fallback reusing the existing aberration/Doppler code
> - Automatic star-count reduction below 60 fps
> - Catalogue subset generated at build time (licence recorded in the About sources)
>
> **FORA:**
> - Owner review of the texts and the usability check (delivery launch SPEC)
> - Rotating frames / acceleration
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
> Scene module `web/src/lab/starflight/` (pure scene functions + presets + URL codec, unit-tested) and an island in `web/src/components/lab/`, both on the lab-engine primitives. Prediction options and answers from the module's message keys.
>
> ### Modelo de dados
>
> | Entity | Fields / change |
> |---|---|
> | `starflight` URL state | module params, step (question/predict/reveal/explore), frame, playback rate |
>
> ## Riscos
>
> - Mid-range Android under 60 fps — mitigation: SVG with few nodes, transforms only, measure with the fps e2e harness (tests/fps.spec.ts)
> - Texts over two sentences per screen in pt/es — mitigation: 360 px no-overflow e2e in all three locales
>
> ## Sinais de sucesso
>
> - Visitors who reach the reveal step of module 6 keep exploring (frame switch or slider used) instead of leaving.
>
> ## Critério de aceite
>
> - The scene, prediction flow and frame switch match the spec's numbers in both frames (como se conferia: `cd web && npx playwright test lab --grep starflight-scene`)
> - Every state of module 6 round-trips through the URL and a shared link reopens the same scene and step (como se conferia: `cd web && npx playwright test lab --grep starflight-url`)
> - Why? with three depths, text description, reduce-motion, no serious axe violations and no horizontal scroll at 360 px in en/pt/es (como se conferia: `cd web && npx playwright test lab --grep starflight-a11y`)
> - Full suites and lint stay green (como se conferia: `cd web && npm test && npm run lint && npx playwright test`)

## Contrato

- [x] nova web/scenarios/starflight-catalogue: the sky of lab module 6 is real: every star of HYG v4.1 up to magnitude 6.5 except the Sun (8,920), with position, distance, magnitude and B−V, written by web/scripts/star-catalogue.mjs to a committed file so the site builds without network (suposto); licence CC BY-SA 4.0 and the link are on the About page in en/pt/es
- [x] nova web/scenarios/starflight-physics: each star's direction comes from aberrationAngle, its temperature is multiplied by the Doppler factor D (a shifted blackbody is a blackbody at D·T), and a star's light grows by D² while the sky patch around it grows by D⁴ (`beaming`), because aberration also packs D² more stars into it; readings show D⁴ (suposto)
- [x] nova web/scenarios/starflight-scene: /lab/starflight/ asks where the stars appear at 90% of c (answer: bunched ahead) and then unlocks speed 0 to 99.9% of c, one on/off toggle per effect, view direction 0 to 180°, Orion's figure against its outline at rest, and the frames "at rest among the stars" and "from the ship"; readings always describe what is drawn, and an effect turned off reads as at rest
- [x] nova web/scenarios/starflight-flight: the simulation clock moves the ship through the real star positions, 1 s = 5 years of star time over 12 s, so nearby stars drift and brighten by the inverse square; both frames look from the same point (suposto)
- [x] nova web/scenarios/starflight-renderer: WebGL (react-three-fiber, one shader for the three effects, its own chunk) with Canvas 2D from the same formulas when WebGL is missing, fails or motion is reduced; while playing under 50 fps the star count falls by a quarter at a time, faintest first, never under 1,500, and readings keep using the whole catalogue (suposto)
- [x] nova web/scenarios/starflight-access: module 6 keeps its whole state in the URL, describes the picture in text, jumps to the last still on play with reduced motion, has Why? in three depths, no serious axe violation and no horizontal scroll at 360 px in en/pt/es
- [x] nova web/scenarios/starflight-hidden: module 6 is noindex and off the trail until lab-3c-launch, like modules 3 to 5 were until 3B (suposto)

## Memória

- web/scenarios decisão starflight-star-d2-sky-d4: one star gains D² in received light and the sky D⁴, because aberration packs D² more stars per patch; drawing each star with D⁴ would count the crowding twice
- web/scenarios decisão starflight-blackbody: star colors and visible share come from a blackbody table (light.ts) used only to paint, never as a number on the page; it keeps stars white, blue or orange at rest, unlike the single-wavelength tint of the Space Trip views
- web/scenarios decisão starflight-clock-is-flight: the clock flies the ship at constant speed instead of speeding it up, so a link at t = 0 already shows the chosen speed; acceleration is left out
- web/scenarios armadilha starflight-two-renderers: the shader in StarflightGl.tsx repeats seeStar and drawStars of scene.ts; change both, the e2e starflight-renderer compares the two pictures within 10%
- web/scenarios armadilha starflight-2d-canvas-size: a 2D canvas drawn at a fixed size and scaled by the page came out 25% dimmer than WebGL; draw at clientWidth × device pixel ratio
- web/scenarios armadilha three-shared-chunk: with two lazy scenes the bundler moves three.js to a shared react-three-fiber chunk; the gzip budget test adds the scene and the shared chunk
- web/scenarios armadilha starflight-catalogue-licence: src/lab/starflight/stars.json is CC BY-SA 4.0, not MIT like the rest; its source, licence and changes travel inside the file
- web/i18n decisão starflight-texts-draft: the lab_sf_* texts in pt and es are drafts until the owner reviews them in lab-3c-launch
- web/scenarios decisão starflight-brightness-reading: the brightness row multiplies D² (beaming on) by D² (aberration on), so one effect alone reads 19× at 90% of c and both read 361×; it counts all light, visible or not, which is why Doppler does not change it

## Fora

- Owner review of the texts and the usability check (lab-3c-launch)
- Rotating frames and acceleration
- Stars fainter than magnitude 6.5 that the Doppler shift would make visible

## Fechamento

2027-01-02 16:58 · branch spec/lab-starflight · base 567d7a48fe

- Contrato: 7 de 7 com prova
- Suíte completa: 1697 testes em 12,7 s (`cd python && uv run pytest -q && cd ../web && npm test`)
- Memória: web/scenarios (+starflight-catalogue, +starflight-physics, +starflight-scene, +starflight-flight, +starflight-renderer, +starflight-access, +starflight-hidden, decisão starflight-star-d2-sky-d4, decisão starflight-blackbody, decisão starflight-clock-is-flight, armadilha starflight-two-renderers, armadilha starflight-2d-canvas-size, armadilha three-shared-chunk, armadilha starflight-catalogue-licence, decisão starflight-brightness-reading); web/i18n (decisão starflight-texts-draft)
- Desafio: 1 de 25 quebras de propósito percebidas pelos testes
- Revisão: 4 achados
  - [bloqueia] web/src/lab/starflight/scene.ts:300: a 0,9c, na nave, com Position (aberração) desligada e Brightness ligada, a tabela mostra "Brightness of the sky (D⁴)" = 361×, mas o céu desenhado à frente só brilha 19× (D²), porque sem aberração as estrelas não se juntam; no inverso (aberração ligada, beaming desligado) mostra 1× e o desenho tem 19×. Medido somando a luz de seeStar a até 3° da frente num céu uniforme, com Doppler desligado. A regra starflight-scene pede que as leituras descrevam sempre o que é desenhado; o teste scene.test.ts:186 fixa o valor errado do primeiro caso. No segundo caso a mesma regra também diz que efeito desligado lê como em repouso: é preciso decidir qual parte vale → corrigido em web/src/lab/starflight/scene.ts
  - [importa] web/tests/fps.spec.ts:227: o teste da redução de estrelas passa com a redução quebrada: rodado aqui deu 59,9 fps e 8.920 estrelas, ou seja, nunca reduziu, e só exige entre 1.500 e 8.920. Se useStarCount (Starflight.tsx:101) deixar de chamar nextCount, ou as leituras passarem a usar só as estrelas desenhadas, nenhum teste falha. O código funciona hoje (com 40 ms a mais por quadro caiu para 5.017 e a leitura seguiu em 8.920); falta um teste que force quadros lentos → corrigido em web/tests/starflight.spec.ts
  - [menor] web/src/components/lab/Starflight2d.tsx:47: no Canvas 2D (movimento reduzido ou sem WebGL), girar ou alargar a tela com a cena parada não redesenha: de 360 para 740 px de largura o canvas ficou com 656 px esticado de 328 para 512 px CSS, com estrelas borradas e maiores até mexer num controle → corrigido em web/src/components/lab/Starflight2d.tsx
  - [menor] web/scripts/star-catalogue.mjs:56: 206 das 8.920 estrelas estão no teto de 6.553,5 anos-luz (distância desconhecida no HYG ou maior que o teto), mas a página diz que cada ponto está "where it really is" (lab_sf_intro) e "at the distances in the HYG catalogue" (lab_sf_why_stars), em en/pt/es → corrigido em web/src/i18n/en.json, web/src/i18n/pt.json e web/src/i18n/es.json
- Decidido sem o usuário: web/scenarios/starflight-physics, web/scenarios/starflight-flight, web/scenarios/starflight-renderer, web/scenarios/starflight-hidden
