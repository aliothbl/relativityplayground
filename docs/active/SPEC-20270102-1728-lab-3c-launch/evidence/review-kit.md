# Delivery 3C — review kit (owner: @aliothbl)

How: open each link on your phone, in each language, follow the steps, tick the box. Texts side by side: [strings-3C.md](strings-3C.md). Anything wrong → note it here (screen + language + what) and it gets fixed in a batch.

Links (production; they stay out of Google and off the trail until you sign off):
- Module 6, Flying near light speed: [en](https://relativityplayground.com/lab/starflight/) · [pt](https://relativityplayground.com/pt/lab/starflight/) · [es](https://relativityplayground.com/es/lab/starflight/)
- Module 7, General relativity: [en](https://relativityplayground.com/lab/general-relativity/) · [pt](https://relativityplayground.com/pt/lab/general-relativity/) · [es](https://relativityplayground.com/es/lab/general-relativity/)

After your sign-off: the trail lists all seven modules and both pages open to search engines.

## Physics — the numbers you should see

Read from the production site on 2027-01-02. Module 6 rows: "From the ship", right after Restart (distance flown 0), unless the row says otherwise. Each pair is ahead / behind.

| Screen | Setting | Stars within 30° | Doppler factor D | Sun-like star's brightest light | Brightness of the sky |
|---|---|---|---|---|---|
| M6 | At rest among the stars | 809 / 564 | 1 / 1 | 500 nm, green, both ways | 1× / 1× |
| M6 | 50% | 1,833 / 187 | 1.73 / 0.577 | 289 nm ultraviolet / 866 nm infrared | 9× / 0.111× |
| M6 | 90% | 5,179 / 31 | 4.36 / 0.229 | 115 nm ultraviolet / 2,179 nm infrared | 361× / 0.00277× |
| M6 | 99% | 8,371 / 3 | 14.1 / 0.0709 | 35 nm ultraviolet / 7,053 nm infrared | 39,600× / 0.0000253× |
| M6 | 99.9% | 8,861 / 0 | 44.7 / 0.0224 | 11 nm ultraviolet / 22,355 nm infrared | 4,000,000× / 0.00000025× |
| M6 | 90%, Position off | 809 / 564 | as at 90% | as at 90% | 19× / 0.0526× |
| M6 | 90%, Color off | as at 90% | 1 / 1 | 500 nm both ways | as at 90% |
| M6 | 90%, Brightness off | as at 90% | as at 90% | as at 90% | 19× / 0.0526× |
| M6 | 90%, end of the flight | 4,301 / 54 | as at 90% | as at 90% | as at 90% |

| Screen | Setting | Expected |
|---|---|---|
| M6 | 90%, end of the flight | 54 light-years flown, 60 years for the stars |
| M7 elevator | any | light crosses the 3 m cabin in 10 ns; both cabins always show the same numbers |
| M7 elevator | Earth, 9.81 m/s² | the beam drops 0.49 × 10⁻¹⁵ m |
| M7 elevator | Moon, 1.62 m/s² | 0.081 × 10⁻¹⁵ m |
| M7 elevator | Mars, 3.71 m/s² | 0.19 × 10⁻¹⁵ m |
| M7 elevator | 20 m/s² | 1 × 10⁻¹⁵ m |
| M7 Sun | after the answer | 1.75 arcseconds; the elevator alone: 0.876 |
| M7 GPS | after the answer | 11.5 km per day; clocks drift 38 microseconds per day |

## Checklist per screen (en / pt / es)

### Module 6, Flying near light speed
- [ ] en [ ] pt [ ] es — question and the three options (spread out / bunched ahead / pushed behind)
- [ ] en [ ] pt [ ] es — reveal: right and wrong answers; the view moves into the ship and the stars bunch up
- [ ] en [ ] pt [ ] es — explore: speed stops, the three effects one by one, view ahead / to the right / behind
- [ ] en [ ] pt [ ] es — Orion: solid line (this view) and dashed line (at rest); on and off
- [ ] en [ ] pt [ ] es — table and the description under the scene
- [ ] en [ ] pt [ ] es — Why?: Simple, Curious (what the crew sees; a real sky), Math
- [ ] en [ ] pt [ ] es — About page: star catalogue credit and licence
- [ ] physics table rows M6 match

### Module 7, General relativity
- [ ] en [ ] pt [ ] es — question and the three options (level / bends down / bends up)
- [ ] en [ ] pt [ ] es — reveal: right and wrong answers; two cabins side by side
- [ ] en [ ] pt [ ] es — explore: Moon / Mars / Earth, slider, both / planet / space
- [ ] en [ ] pt [ ] es — "Floating outside": straight light, rising cabins
- [ ] en [ ] pt [ ] es — the Sun question; its three links open the curved grid, the light ray and the orbit
- [ ] en [ ] pt [ ] es — the GPS question; its link opens the GPS story with the correction off
- [ ] en [ ] pt [ ] es — Why?: Simple, Curious (equivalence principle; 1919 eclipse), Math
- [ ] physics table rows M7 match

### Comfort
- [ ] Module 6 flies smoothly on my phone: ____________ (model)
- [ ] Phone with "reduce motion" on: play jumps to the final picture, no animation
- [ ] Shared link: copy the URL in the middle of a module, open it in another tab → same scene, same step

Already measured: both animations run at 60 fps in the throttled phone profile (4× slower CPU, all 8,920 stars). That is a simulation; your phone is the real check.

## Points that need your decision

Decided by the owner on 2027-01-02: "ok nos 5, pode aplicar os ajustes". Point 2 is applied on the branch; production shows the old word until the merge. This covers the five points, not the checklists.

1. **M6, brightness D⁴.** The lab spec says brightness grows as D⁴. That is true for a patch of sky, and the table shows it. One single star grows as D² (the other D² comes from the stars crowding together), so that is how each star is drawn. → kept.
2. **M6, "beaming" in pt and es.** The button says "Brilho (beaming)" and "Brillo (beaming)", in English. → applied: "Brilho (efeito farol)" and "Brillo (efecto faro)".
3. **M6, pace of the flight.** One second of animation is 5 years for the stars, so the nearest ones drift past while Orion barely changes. → kept.
4. **M7, drawn size of the bend.** The real drop is smaller than a proton, so it is drawn a million billion times larger, and the page says so. → kept.
5. **M7, "elevator" and "cabin".** The intro says elevator (elevador, ascensor) and the scene says cabin (cabine, cabina), because one of them is a rocket. → both words kept.

## Usability (in place of 5 external testers)
- [ ] I completed module 6 and can explain why the stars bunch up ahead
- [ ] I completed module 7 and can explain why light bends in a cabin at rest on Earth
- [ ] Notes / changes I want:

## Sign-off

Owner, 2027-01-02: "revisei e aprovo os dois módulos, pode publicar". It answers the request to approve the physics, the texts and the phone use of modules 6 and 7, and sends no corrections. The approval covers the whole kit; the boxes above were not ticked one by one.
