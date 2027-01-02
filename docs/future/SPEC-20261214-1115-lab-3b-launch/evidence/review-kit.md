# Delivery 3B — review kit (owner: @aliothbl)

How: open each link on your phone, in each language (English unprefixed, `/pt/…`, `/es/…`), follow the steps, tick the box. Texts side by side: `strings-3B.md`. Anything wrong → note it here (screen + language + what) and I fix it in a batch.

Links (production; they stay out of Google and off the trail until you sign off):
- Module 3: https://relativityplayground.com/lab/simultaneity/ · /pt/lab/simultaneity/ · /es/lab/simultaneity/
- Module 4: https://relativityplayground.com/lab/twins-live/ · /pt/lab/twins-live/ · /es/lab/twins-live/
- Module 5: https://relativityplayground.com/lab/minkowski/ · /pt/lab/minkowski/ · /es/lab/minkowski/

The trail page on production still lists only modules 1–2; it gains 3–5 when this delivery is merged.

## Physics — the numbers you should see

| Screen | Setting | Expected |
|---|---|---|
| M3 explore | train 50%, 400 m | platform clocks: same moment; train clocks: front 0.667 µs earlier |
| M3 explore | train 80%, 400 m | front 1.07 µs earlier |
| M3 explore | train 80%, 200 m | front 0.534 µs earlier (half the length, half the gap) |
| M3 explore | train 10%, 400 m | front 0.133 µs earlier |
| M3 Why? → Math | 50%, 400 m | γ = 1.155; train 346.4 m from the platform; v L₀/c² = 0.667 µs |
| M4 reunion | 4 light-years, 80% | Earth 10 years, traveler 6; signals received: Earth 6, traveler 10 (1 out + 9 back) |
| M4 reunion | same | the traveler's "now" on Earth swings from year 1.8 to 8.2 |
| M4 reunion | 4 light-years, 50% | 16 and 13.9 years (birthdays: 16 and 13); "now" 6.0 → 10.0 |
| M4 reunion | 4 light-years, 95% | 8.42 and 2.63 years (birthdays: 8 and 2); "now" 0.4 → 8.0 |
| M4 reunion | 6 light-years, 80% | 15 and 9 years |
| M4 ship frames | 4 light-years, 80% | the other leg is at 97.6% of c; still 10 and 6 years at the reunion |
| M5 Order that swaps | other observer 60% right | you: A, then B; other: B, then A; B at distance 3, time −1 for them |
| M5 Order that swaps | slide from 33% to 34% | the order swaps (limit: 33.3% of c) |
| M5 Cause and effect | any speed | always A, then B; a clock from A to B counts 2.83 years |
| M5 Lightning strikes | 50% right | you: same time; other: B (front) first. Time 0.33 and −0.33: the 0.667 µs of module 3 |
| M5 The twins' trip | 80% right | 10 years for the Earth twin, 6 for the traveler: the same as module 4 |
| M5 hyperbolas | 60% | the other observer's first tick falls at 1.25 of your ticks |

## Checklist per screen (en / pt / es)

### Module 3, Simultaneity
- [ ] en [ ] pt [ ] es — question and the three options (platform / train / both)
- [ ] en [ ] pt [ ] es — reveal: right and wrong answers; the table shows who has seen which flash
- [ ] en [ ] pt [ ] es — explore: "When did the strikes happen?" on both clocks, speed and length sliders, description under the scene
- [ ] en [ ] pt [ ] es — frame switch "From the train": train still, platform slides back, front strike first
- [ ] en [ ] pt [ ] es — Why?: Simple, Curious (key to most paradoxes), Math with your numbers
- [ ] physics table rows M3 match

### Module 4, Twin paradox, live
- [ ] en [ ] pt [ ] es — question and the three options (Earth / traveler / neither)
- [ ] en [ ] pt [ ] es — reveal: right and wrong answers; trip above, diagram drawn live below
- [ ] en [ ] pt [ ] es — explore: before the turn, after the turn, reunion; birthdays, signals and "now"
- [ ] en [ ] pt [ ] es — frames Earth / Ship, out / Ship, back: the traveler's line always bends
- [ ] en [ ] pt [ ] es — Why?: Simple, Curious (yearly signals; new "now"), Math
- [ ] physics table rows M4 match

### Module 5, Minkowski diagram
- [ ] en [ ] pt [ ] es — question and the three options (yes / no / only faster than light)
- [ ] en [ ] pt [ ] es — reveal: right and wrong answers
- [ ] en [ ] pt [ ] es — explore: the four examples, speed slider, order for each observer, light cone
- [ ] en [ ] pt [ ] es — events by touch: drag a point, tap to add one, type numbers, remove
- [ ] en [ ] pt [ ] es — "The other observer" view; hyperbolas on and off
- [ ] en [ ] pt [ ] es — Why?: Simple (scissors), Curious (causes; outside the cone), Math
- [ ] physics table rows M5 match

### Comfort
- [ ] Phone with "reduce motion" on: play jumps to the final picture, no animation
- [ ] Shared link: copy the URL in the middle of a module, open it in another tab → same scene, same step

## Points that need your decision

Points 2–4 were decided by the owner on 2027-01-02 ("ok nos textos, pode aplicar os ajustes") and applied on the branch; production shows the old words until the merge. Point 1 was accepted as is the same day.

1. **M4 at 95% of c, ship frames.** The two lines nearly overlap and are hard to tell apart. The physics is right (both move at almost the speed of light there). Accept, or limit the speed stop? → accepted as is (owner, 2027-01-02)
2. **M5 "see" (en/pt/es).** Module 3 uses "see" for light reaching the eyes. Module 5 uses it for the order on each observer's clocks ("can another observer see B happen before A?", "everyone sees A first"). Keep the simple word, or write "for another observer, can B happen before A?" → applied: "happens" in en/pt/es
3. **pt, M5 lightning note.** It says "na traseira / na dianteira"; module 3 says "de trás / da frente". Use module 3's words? → applied: "de trás / da frente"
4. **es, M4 turnaround.** "Antes de la vuelta" and "la luz de la vuelta" can also mean the trip back; module 5 says "media vuelta". Use "media vuelta" in module 4 too? → applied where "vuelta" was the noun; "dar la vuelta" stays

## Usability (in place of 5 external testers)
- [ ] I completed module 3 and can explain why the two people disagree about "at the same time"
- [ ] I completed module 4 and can explain why the traveler is the younger one
- [ ] I completed module 5 and can explain when the order of two events can swap
- [ ] Notes / changes I want:
