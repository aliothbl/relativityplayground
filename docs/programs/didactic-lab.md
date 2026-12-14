# Program: didactic-lab

**Owner:** @aliothbl

Didactic Lab, from `docs/didactic-lab-spec.md` (owner's "Fase 3 — Laboratório didático", 2026-12-13; deliveries confirmed 2026-12-14). Physics first (library v0.4 → TypeScript mirror), then the shared lab engine, then three deliveries, each closed by its launch SPEC: 3A modules 1–2, 3B modules 3–5, 3C modules 6–7.

- SPEC-20261214-1115-lib-kinematics-v04 | depends on: —
- SPEC-20261214-1115-web-kinematics-mirror | depends on: SPEC-20261214-1115-lib-kinematics-v04
- SPEC-20261214-1115-lab-engine | depends on: SPEC-20261214-1115-web-kinematics-mirror
- SPEC-20261214-1115-lab-train-light | depends on: SPEC-20261214-1115-lab-engine
- SPEC-20261214-1115-lab-light-clock | depends on: SPEC-20261214-1115-lab-train-light
- SPEC-20261214-1115-lab-3a-launch | depends on: SPEC-20261214-1115-lab-train-light, SPEC-20261214-1115-lab-light-clock
- SPEC-20261214-1115-lab-simultaneity | depends on: SPEC-20261214-1115-lab-3a-launch
- SPEC-20261214-1115-lab-twins-live | depends on: SPEC-20261214-1115-lab-3a-launch
- SPEC-20261214-1115-lab-minkowski | depends on: SPEC-20261214-1115-lab-simultaneity, SPEC-20261214-1115-lab-twins-live
- SPEC-20261214-1115-lab-3b-launch | depends on: SPEC-20261214-1115-lab-simultaneity, SPEC-20261214-1115-lab-twins-live, SPEC-20261214-1115-lab-minkowski
- SPEC-20261214-1115-lab-starflight | depends on: SPEC-20261214-1115-lab-3b-launch
- SPEC-20261214-1115-lab-general-relativity | depends on: SPEC-20261214-1115-lab-3b-launch
- SPEC-20261214-1115-lab-3c-launch | depends on: SPEC-20261214-1115-lab-starflight, SPEC-20261214-1115-lab-general-relativity
