# Journal — SPEC-20261212-1448

## SNAPSHOT (overwrite — MUST fit in the first 60 lines of the file)

**Last updated:** 2026-12-13 12:47
**Where I am:** start — nothing done yet
**Next step:** <first concrete step>
**Last decision:** —
**Current blocker:** none
**On resume, read:** this SPEC's main.md

### Phases
| # | Description | Status | Updated |
|---|---|---|---|
| 1 | <phase> | pending | 2026-12-13 09:07 |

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

## 2026-12-13 09:07 — [activation] SPEC activated (branch feat/site-donate, base main)

## 2026-12-13 09:18 — [decision] Ko-fi only; criterion 2 amended (Ko-fi blocks bots)

Platform: Ko-fi only. User 2026-12-13 09:04: "Pronto, https://ko-fi.com/relativityplayground" (account created during this session; the user had said 08:57 "Vou criar a conta no Ko-fi e te passo").
Discovery: ko-fi.com answers every automated client with a Cloudflare challenge (403 "Just a moment…"), curl and headless Chromium alike, even for usernames that do not exist, so "the link resolves" cannot be proven by a test.
Contract amend, criterion 2. Before: "Donation links resolve on the live site" (verify against production). After: "On the deployed site the footer and results-card links point to https://ko-fi.com/relativityplayground in a new tab (automated), and the owner confirms in a real browser that the Ko-fi page opens". User 09:12 chose "Teste no site + você confirma (Recommended)".
The automated part runs against the branch's Workers Builds preview (same build that goes to production), because a SPEC must close before its PR merges (docs/active empty on main); production is re-checked after merge.
⎿ commit d44a043+dirty · 6 files changed, 62 insertions(+), 59 deletions(-)

## 2026-12-13 12:47 — [note] verify: 2/2 criteria passed (commit `c964095`)

- PASS: Donate links appear in the footer and on the results card a…
- PASS: On the deployed site the footer and results-card links poin…

## 2026-12-13 12:47 — [attempt] Criterion 2 false [x]: verify stamped it without the owner's confirmation

`specctl verify` ran the automated half of criterion 2 against the branch preview (PASS: footer and results-card links point to https://ko-fi.com/relativityplayground, new tab) and marked the whole criterion [x]. The criterion also requires the owner to confirm in a real browser that the Ko-fi page opens, which has not happened. Correction: criterion 2 is back to [ ]; the automated half stays recorded here as PASS (commit c964095, preview feat-site-donate).
User 12:47: "Estou com pendencia no paypal" — the Ko-fi page cannot take payments yet, so the owner check waits for it.
⎿ commit c964095+dirty · 2 files changed, 7 insertions(+), 2 deletions(-)
