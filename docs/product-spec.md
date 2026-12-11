# Relativity Playground — Product Spec

Dec 11, 2026 · @Alioth

## Vision

Relativity Playground is a free, mobile-first website where anyone can play with Einstein's relativity and see, in numbers and pictures, how time and space bend. It ships in four phases, starting with a space-trip time dilation MVP in English, and is funded by optional donations.

**Audience.** Curious teenagers and adults, students (roughly 14+), teachers who want a classroom demo, and science-content fans. No physics background assumed; no account needed.

**Product principles**

- **Play first, formula second.** Every scenario works with sliders and presets alone. The math is one tap away, never in the way.
- **Real numbers, honest physics.** Every result comes from the exact formulas, not approximations, and is unit-tested against known values (GPS, muons, twin paradox textbook cases).
- **Relatable comparisons.** Results are translated into human terms: "you come back 3 years younger than your sister", "that's 12 birthdays you skipped".
- **Phone-sized and fast.** Loads in under 2 seconds on a mid-range phone; works offline after first visit.
- **Shareable.** Every scenario state lives in the URL, so a link reproduces exactly what someone saw.
- **Translatable from day one.** No user-facing string is hard-coded; English ships first, Portuguese and Spanish follow.
- **Free, no ads, no tracking.** Privacy-friendly analytics only; donations keep it running at launch (see Monetization).

**Out of scope.** User accounts, quantum mechanics, a full physics engine, native mobile apps (the website installs as a PWA instead).

## Roadmap

The product ships in four phases; each one is live and useful on its own, and no dates are set yet.

&#91;embedded content: Roadmap · 4 phases with ship gates\]

Phase 1 carries most of the work, since it also builds the shared layout, physics core, i18n scaffolding, hosting and donations that later phases reuse.

## Phase 1: Space Trip (special relativity MVP)

Phase 1 launches relativityplayground.com with one polished scenario: pick a destination and a speed, and watch two clocks drift apart. It ends when the site is live, mobile-ready, and accepting donations.

**Core flow**

1. Pick a destination preset (Moon, Mars, Sun, Proxima Centauri, Galactic Center, Andromeda) or type a custom distance in light-years or km.
2. Set speed with a slider in % of light speed (0% to 99.9999%), with labelled stops: fastest car, Parker Solar Probe, 50%, 90%, 99%, 99.99%.
3. Choose one-way or round trip.
4. Press Launch: a short animation moves the ship while two clocks run side by side, "Earth" and "Traveler".
5. Results card shows trip time on Earth, trip time for the traveler, the difference, and the Lorentz factor (γ).

**Twin mode (round trip).** Enter both twins' ages (default 20). On arrival home the card says "You are 27, your twin is 61" with simple avatars aged accordingly.

**Explain-it layer.** Each result has a "Why?" drawer with three depths:

- **Simple:** one or two plain sentences ("Moving clocks tick slower. At 99% of light speed, every traveler second is about 7 Earth seconds.").
- **Curious:** a short illustrated explanation (light clock diagram, why nobody feels it on board).
- **Math:** the formula with the user's own numbers substituted, step by step.

**Guided tour.** A 5-step "Start here" walkthrough for first-time visitors: a trip to Mars, then Proxima at 50%, then 99%, then the twin paradox, then "try your own".

**Fun facts strip.** Real-world anchors: astronauts on the ISS age about 0.005 s less per 6 months; muons from cosmic rays reach the ground only because of time dilation.

**Also in Phase 1**

- About page (who made it, sources, "spotted an error?" link to GitHub issues).
- Donate button (Ko-fi and GitHub Sponsors) in footer and on the results card, never a popup.
- Share button that copies a URL with the scenario state, plus an Open Graph preview image.
- Light and dark theme; works in portrait on a 360 px wide screen.
- i18n scaffolding with English only (see Phase 4).
- Python library v0.1 on PyPI (special relativity), with docs site, a twin paradox notebook, and the shared test vectors the website checks against.

**Done when**

- [ ] Physics core passes unit tests against the reference cases in the formulas section
- [ ] Lighthouse mobile score of 90+ for performance and accessibility
- [ ] Domain live on HTTPS; relativityplayground.online redirects to .com
- [ ] Donation links working
- [ ] 5 non-physicist testers can complete the guided tour and explain the twin result in their own words
- [ ] pip install relativity-playground works, and website results match the library's test vectors in CI

## Phase 2: Gravity Clocks (general relativity)

Phase 2 adds a second scenario where clocks slow down near heavy objects, with GPS as the real-world hook. Same layout as Space Trip, so users already know the controls.

**Core flow**

1. Choose a place: sea level, Everest summit, ISS orbit, GPS orbit, surface of the Sun, white dwarf, neutron star, near a black hole.
2. For the black hole, a slider sets distance in multiples of the event horizon radius (from 1.01× to 100×).
3. Choose how long you stay (1 hour to 10 years).
4. Two clocks run: "You, there" vs "Far away". The results card shows the time difference and how many times slower your clock ticks.

**GPS story.** A dedicated mini-scenario that splits the GPS satellite clock drift into its two causes: about +45 µs/day from weaker gravity, about −7 µs/day from orbital speed, net about +38 µs/day. A toggle "turn off relativity correction" shows the map position drifting about 10 km per day.

**Combined mode.** For orbits (ISS, GPS), show speed and gravity effects together, so users see they partly cancel.

**Black hole visuals (simple).** A 2D top-down view with the horizon, the photon sphere, and the user's ship. No ray-traced lensing in this phase.

**Done when**

- [ ] GPS numbers match published values within 1 µs/day
- [ ] Clocks never show nonsense inside or at the horizon (slider stops at 1.01×, with an explanation of why)
- [ ] "Why?" drawer covers gravity at all three depths

## Phase 3: Seeing Relativity (visual effects)

Phase 3 makes the effects visible, not just countable, by adding three interactive visualizations that reuse the Space Trip speed slider.

- **Length contraction.** The ship and the distance to the star shrink along the direction of motion as speed rises. A ruler overlay shows "4.2 light-years becomes 0.6 light-years for you", which answers "how did the traveler get there so fast?".
- **Doppler color shift.** Looking forward from the ship, stars shift from yellow to blue and then to ultraviolet (shown as "invisible" with an explanation); looking back, they redden. A color bar maps wavelength to what the eye sees.
- **Starfield aberration.** Stars bunch toward the front of the view as speed approaches light speed (the "tunnel" effect). Built on a 2D canvas first; WebGL only if performance needs it.
- **Spacetime diagram (optional, "Curious" depth).** A simple Minkowski diagram of the twin trip with both worldlines, for users who want the geometric picture.

**Done when**

- [ ] All visuals hold 60 fps on a mid-range Android phone, with a reduced-motion fallback
- [ ] Each visual has a one-sentence caption and a "Why?" drawer

## Phase 4: Portuguese and Spanish

Phase 4 ships full Portuguese (pt-BR) and Spanish (es) versions; because i18n is built in from Phase 1, this is mostly translation and review work.

- URLs per language: `/en/`, `/pt/`, `/es/`, with `hreflang` tags so search engines show the right one.
- Auto-detect browser language on first visit, with a visible language switcher that remembers the choice.
- Number and unit formatting per locale ("0,99c" vs "0.99c", decimal commas).
- Translation workflow: English strings in JSON files in the repo; a first draft by machine translation, then a human review pass per language by a native speaker who knows the physics terms.
- A small glossary per language for terms that must stay consistent (dilatação do tempo, contracción de la longitud, fator de Lorentz).

**Later ideas (not scheduled):** classroom mode with printable worksheets, more languages, a "build your own scenario" sandbox, a light-speed race game, an embeddable widget for blogs.

## Physics model and formulas

Every formula is written first in the Python library and mirrored in a small TypeScript module with no UI code; both are tested against the same reference cases. Phase 1 assumes constant speed with instant acceleration and says so in the "Curious" drawer.

**Special relativity (Phase 1).** With β = v / c, the Lorentz factor, Earth-frame trip time for distance d, and traveler time:

```latex
\gamma = \frac{1}{\sqrt{1-\beta^2}} \qquad t_{\text{Earth}} = \frac{d}{v} \qquad t_{\text{traveler}} = \frac{t_{\text{Earth}}}{\gamma}
```

**Gravity (Phase 2).** Clock rate at distance r from a mass M, with Schwarzschild radius r\_s = 2GM / c²; for orbits, the weak-field combined form adds the speed term:

```latex
\frac{d\tau}{dt} = \sqrt{1-\frac{r_s}{r}} \qquad \frac{d\tau}{dt} \approx 1 - \frac{GM}{rc^2} - \frac{v^2}{2c^2}
```

**Visual effects (Phase 3).** Length contraction, relativistic Doppler (approaching source), and aberration of a star at angle θ:

```latex
L = \frac{L_0}{\gamma} \qquad \lambda_{\text{obs}} = \lambda_0\sqrt{\frac{1-\beta}{1+\beta}} \qquad \cos\theta' = \frac{\cos\theta + \beta}{1+\beta\cos\theta}
```

**Numerical care.** Near light speed, 1 − β² loses precision in floating point. The slider stores the gap to light speed (1 − β) directly and computes 1 − β² as (1 − β)(1 + β), so 99.9999% stays exact.

**Reference cases for unit tests**

| Case | Input | Expected |
| --- | --- | --- |
| Lorentz factor | 99% of c | γ ≈ 7.089 |
| Proxima Centauri, one way | 4.24 ly at 50% of c | Earth 8.48 y, traveler 7.34 y |
| Proxima Centauri, one way | 4.24 ly at 99% of c | Earth 4.28 y, traveler 0.60 y |
| GPS satellite clock | orbit radius 26,560 km | gains about 38 µs/day vs ground |
| Cosmic-ray muon | 99.8% of c, 2.2 µs lifetime | γ ≈ 15.8, lives about 35 µs in Earth frame |
| Black hole edge | r = 1.01 r\_s | clock rate ≈ 0.0995 |

## Tech stack and operations

The recommended stack is a static site (Astro + TypeScript, with small React islands for the interactive parts) on free Cloudflare hosting, so running costs stay at roughly the domain fees.

| Area | Choice | Why |
| --- | --- | --- |
| Framework | Astro + TypeScript | Static pages per language are great for SEO; interactivity only where needed |
| Interactive UI | React islands, SVG for clocks and diagrams, Canvas 2D for starfields | Simple, well documented, easy to find help |
| Physics core | Python library on PyPI (reference) + TypeScript mirror in the website | Portfolio piece; shared test vectors keep both identical |
| i18n | Astro i18n routing (`/en/`, `/pt/`, `/es/`) + JSON string files | Language routes and translations exist from Phase 1 |
| Tests | Vitest (physics), Playwright (one smoke test per scenario) | Catches wrong numbers before users do |
| Hosting | Cloudflare static hosting, deploy on every push to `main` | Free tier, global CDN, HTTPS included |
| Code | One public GitHub repo (python/ and web/ folders), MIT license | Lets others spot physics errors and contribute translations |
| Analytics | Cloudflare Web Analytics or Plausible | No cookies, no consent banner |
| Donations | Ko-fi (one-off, accepts cards and PayPal) + GitHub Sponsors | No backend needed; just links |
| Offline | PWA manifest + service worker | Installable on phones, works in classrooms with bad Wi-Fi |

**Domains.** relativityplayground.com is the canonical site. relativityplayground.online sends a permanent (301) redirect to .com, keeping the path, so it never competes in search results. Both are managed in Cloudflare DNS.

**i18n rules from day one.** Every user-facing string lives in `src/i18n/en.json`; numbers go through `Intl.NumberFormat`; layouts tolerate text 30% longer than English (Portuguese and Spanish run longer); no text baked into images.

### Architecture: Python library + TypeScript website

The project has two parts in one public GitHub repo: an open-source Python library that is the reference physics engine and portfolio piece, and the static TypeScript website people play with.

| Part | Language | Role | Published as |
| --- | --- | --- | --- |
| `relativity-playground` library | Python 3.11+ | Reference implementation of every formula, with tests, docs and example notebooks | PyPI package: `pip install relativity-playground` (name was free on PyPI on 2026-12-11) |
| Website | TypeScript | Same formulas mirrored in a small module, plus sliders, animation and translations | relativityplayground.com |

**How the two stay in sync.** A script in the library generates `test-vectors.json`: hundreds of inputs with expected outputs, including edge cases near light speed and near the event horizon. The website's Vitest suite runs against that file in CI, and any result off by more than one part in a billion fails the build.

**Library contents.** Modules `special` (Lorentz factor, trip and twin times, length contraction, Doppler, aberration), `gravity` (Schwarzschild clock rate, weak-field orbits, GPS), and `constants` (CODATA values). No required dependencies; NumPy optional for array inputs.

**Library tooling.** uv for packaging, pytest + Hypothesis (property tests such as "traveler time never exceeds Earth time"), Ruff and mypy, Astropy in tests only to cross-check results, MkDocs Material docs on GitHub Pages, and Jupyter notebooks (twin paradox, GPS, black hole) that open in Google Colab.

**Release plan.** Library v0.1 (special relativity) ships with Phase 1, v0.2 (gravity) with Phase 2, v0.3 (visual-effect formulas) with Phase 3.

**Portfolio value.** A README with an animated GIF of the site, badges (tests, PyPI version, docs), a docs site, and a LinkedIn post at each phase launch linking both the site and the library.

**Options rejected.** A Python backend serving the website would add a server to pay for and a network delay on every slider move. Python in the browser (Pyodide) adds roughly 10 MB of download, which is too slow on phones. Go has no libraries that help here, and the interface would still need TypeScript.

### Libraries

| Need | Library | Phase |
| --- | --- | --- |
| Site, pages per language | [Astro](https://astro.build) with its built-in i18n routing | 1 |
| Interactive components | [React](https://react.dev) islands inside Astro | 1 |
| Translated strings | [Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs) (type-safe messages, tiny bundle) | 1 |
| Accessible sliders, drawers, toggles | [Radix UI](https://www.radix-ui.com) primitives | 1 |
| Styling | [Tailwind CSS](https://tailwindcss.com) | 1 |
| UI animation (clocks, ship, results card) | [Motion](https://motion.dev) (formerly Framer Motion) + plain SVG | 1 |
| Formulas in the "Math" drawer | [KaTeX](https://katex.org) | 1 |
| Physics and math (website) | None: plain TypeScript with `Math`; physical constants in one `constants.ts` file (CODATA values) | 1 |
| Tests | [Vitest](https://vitest.dev) for physics, [Playwright](https://playwright.dev) for smoke tests | 1 |
| Installable offline app | [@vite-pwa/astro](https://vite-pwa-org.netlify.app/frameworks/astro) | 1 |
| Share preview images | [Satori](https://github.com/vercel/satori) to render Open Graph images at build time | 1 |
| Spacetime diagram, axes and scales | [d3-scale](https://d3js.org/d3-scale) + SVG | 3 |
| Starfield, Doppler colors, aberration | Canvas 2D first; [PixiJS](https://pixijs.com) if more speed is needed | 3 |
| 3D views (only if added later) | [Three.js](https://threejs.org) | later |

### Monetization

The site launches free with donations; a paid tier can be added later without rebuilding anything, because checkout is a hosted service and only one small serverless function would be added.

- **Donations at launch.** Ko-fi and GitHub Sponsors both work for an individual, no company needed. Check local tax rules for declaring that income.
- **Possible premium later (ideas, not committed).** A classroom pack (printable worksheets, teacher guide, presentation mode) or extra advanced scenarios. The core scenarios stay free, and the Python library stays MIT.
- **Payments if premium happens.** A merchant of record such as Lemon Squeezy or Paddle sells on your behalf and handles sales tax and VAT worldwide, which is simplest for an individual. Stripe directly gives more control but leaves taxes to you.
- **What changes technically.** One Cloudflare Worker to receive the checkout webhook and unlock premium content; the rest of the site stays static.

## Open questions

- [ ] Brand: a name and logo style (playful cartoon vs clean science look)? Affects every screen in Phase 1.
- [ ] Should Phase 1 include a "realistic ship" option with 1 g constant acceleration, or keep constant speed only until a later phase?
- [ ] Who reviews the physics? A teacher or physics student checking the "Why?" texts before launch would add credibility.
- [ ] Donation platform: Ko-fi alone at launch, or Ko-fi plus GitHub Sponsors from day one?
- [ ] Portuguese variant: Brazilian Portuguese only, or also European Portuguese?
