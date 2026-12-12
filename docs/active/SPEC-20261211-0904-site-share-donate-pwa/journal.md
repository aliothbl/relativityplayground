# Journal — SPEC-20261211-0904

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-12 14:50
**Where I am:** start — nothing done yet
**Next step:** <first concrete step>
**Last decision:** —
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | <phase> | pending | 2026-12-12 14:39 |

### Confirmed facts / Likely inferences / Open questions
<!-- anti-hallucination by structure: separate what is KNOWN (verified in code/tests) from what is a GUESS (inferred) from what is OPEN. Never treat an inference as a fact. -->
- fact:
- inference:
- question:

### Key user answers

### Failed attempts

### Files touched

### Where I stopped

### Sessions (max 5 lines + 1 aggregate)

## LOG (append-only — NEVER edit old entries)
<!-- types: activation discovery decision attempt blocker unblock refactor note completion | new entry: specctl log -->

## 2026-12-12 14:39 — [activation] SPEC activated (branch feat/site-share-pwa, base main)

## 2026-12-12 14:50 — [decision] Donations moved out to SPEC-20261212-1448-site-donate

User (2026-12-12 14:33): "pode fazer sem a doação". Before that, at 14:33: "Acho que não vou fazer por agora a doacao".
Contract change: the donate scope item, the donate criterion, the donate invariant and the platform-choice risk were removed. They now live in the future SPEC SPEC-20261212-1448-site-donate (draft, size S, program relativity-playground). phase1-launch now also depends on site-donate, because its "Donation links resolve" criterion still stands. Remaining here: About, Share, OG meta/images, PWA offline (4 criteria).
⎿ commit fe409c0+dirty · 3 files changed, 3 insertions(+), 68 deletions(-)
