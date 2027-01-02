# SPEC-20270102-1728-lab-3c-launch: Lab 3c launch

**Porte:** M | **Áreas:** web/scenarios, web/i18n | **Branch:** spec/lab-3c-launch | **Base:** main
**Programa:** didactic-lab
**Ordem:** 3
**Depende de:** lab-starflight, lab-general-relativity
Id na versão antiga: SPEC-20261214-1115-lab-3c-launch

## Pedido

> # lab 3c launch
>
> Ship delivery 3C of the Didactic Lab (modules 6 Flight near c and 7 General relativity): owner physics/text review in en/pt/es, 60 fps, owner usability approval, shared links.
>
> - **Features:** web/scenarios, web/i18n
> - **Origem:** User 2026-12-14 11:13 pasted "Fase 3 — Laboratório didático" (recorded as docs/didactic-lab-spec.md); 11:14 chose deliveries 3A 1-2 · 3B 3-5 · 3C 6-7, Spanish alongside with owner review, clean science-book style, owner reviews for now
> - **Palavras-chave:** lab, delivery-3C, launch, review, fps, usability
>
> ## Objetivo
>
> The "Done when" gate of docs/didactic-lab-spec.md for delivery 3C. Each delivery is complete and publishable alone; this SPEC is the sign-off.
>
> ## Escopo
>
> **DENTRO:**
> - Review kit (checklist per screen + en|pt|es sheet) for modules 6 Flight near c and 7 General relativity; owner reviews physics and texts (decision 2026-12-14: the owner, for now); fixes applied
> - fps measurement on a mid-range Android profile (CPU throttling in the fps harness + owner's phone) and reduce-motion check
> - Owner usability approval in place of 5 external testers (decision 2026-12-14, as in the Phase 1 launch)
> - Modules of 3C linked from the trail page and the home page
>
> **FORA:**
> - An external physics reviewer (can join later)
> - Teacher mode
>
> ## Invariantes
>
> - NEVER a delivery public before the owner signs off its checklist
> - ALWAYS the reference cases of the delivery pass in Python and TypeScript
>
> ## Implementação
>
> Same mechanics as i18n-pt-review / i18n-es: review kit in evidence/, owner sign-off quote, then the modules join the trail and home. Depends on: lab-starflight, lab-general-relativity.
>
> ### Modelo de dados
>
> | Entity | Fields / change |
> |---|---|
> —
>
> ## Riscos
>
> - Review finds physics or wording issues late — mitigation: the kit lists every screen; fixes go in batches with a log entry each
>
> ## Sinais de sucesso
>
> - Delivery 3C is live and the owner would show it in a classroom.
>
> ## Critério de aceite
>
> - Every reference case of the delivery passes in Python and TypeScript (como se conferia: `cd python && uv run pytest -q tests/test_kinematics.py && cd ../web && npx vitest run src/physics/kinematics.test.ts`)
> - 60 fps on the mid-range Android profile and reduce-motion works on every module of the delivery (como se conferia: `cd web && npx playwright test fps lab --grep "3C-fps|reduced-motion"`)
> - The owner signed off physics and texts in en, pt and es for every screen of the delivery (como se conferia: manual @aliothbl)
> - The owner approved usability (completes each module and can explain the result) (como se conferia: manual @aliothbl)
> - Every scene of the delivery opens correctly from a shared link on production (como se conferia: `cd web && BASE_URL=https://relativityplayground.com npx playwright test lab --grep url`)

## Contrato

- [ ] nova web/scenarios/lab-3c-public: /lab/starflight/ and /lab/general-relativity/ (+/pt/, /es/) are in `SHIPPED`, so the trail lists the seven modules in order, and both are indexable with hreflang
- [ ] remove web/scenarios/starflight-hidden: delivery 3C makes module 6 public
- [ ] remove web/scenarios/general-relativity-hidden: delivery 3C makes module 7 public
- [ ] entrega revisao-do-dono: physics, texts in en/pt/es and usability of modules 6 and 7 signed off by the owner before anything becomes public | manual: the owner answers the review kit in evidence/review-kit.md and the sign-off is quoted there
- [ ] entrega producao-3c: every 3C scene opens from a shared link on production after the merge | manual: BASE_URL=https://relativityplayground.com npx playwright test starflight general-relativity --grep url

## Memória

## Fora

- An external physics reviewer
- Teacher mode
