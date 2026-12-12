# relativity-playground

[![tests](https://github.com/aliothbl/relativityplayground/actions/workflows/python.yml/badge.svg)](https://github.com/aliothbl/relativityplayground/actions/workflows/python.yml)
[![PyPI](https://img.shields.io/pypi/v/relativity-playground)](https://pypi.org/project/relativity-playground/)
[![docs](https://img.shields.io/badge/docs-aliothbl.github.io-blue)](https://aliothbl.github.io/relativityplayground/)
[![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/aliothbl/relativityplayground/blob/main/python/notebooks/twin_paradox.ipynb)

Exact relativity formulas — Lorentz factor, trip times, the twin paradox, curved spacetime and clocks in gravity (GPS) — behind [relativityplayground.com](https://relativityplayground.com). Pure Python 3.11+, no dependencies.

## Install

```bash
pip install relativity-playground
```

## Example: a trip to Proxima Centauri

```python
from relativity_playground import trip_times, twin_ages, constants as k

proxima = k.light_years_to_meters(4.24)

t = trip_times(proxima, beta=0.99)  # one way at 99% of light speed
print(k.seconds_to_years(t.earth))  # 4.28... years pass on Earth
print(k.seconds_to_years(t.traveler))  # 0.60... years pass on board

ages = twin_ages(proxima, beta=0.99)  # round trip, both twins start at 20
print(ages.traveler, ages.stay_at_home)  # 21.2... 28.5...
```

Near light speed, pass `gap = 1 - beta` instead of `beta` (e.g. `gap=1e-6` for 99.9999%) to keep full precision.

## Example: the GPS clock

```python
from relativity_playground import gps_drift

d = gps_drift()  # a GPS satellite clock vs a clock at sea level, per day
print(d.gravity, d.speed, d.net)  # +45.7 us (weaker gravity), -7.2 us (speed), +38.4 us
print(d.position_error / 1e3)  # 11.5 km of position error per day if uncorrected
```

## What's inside

- `special`: Lorentz factor, trip times, twin ages, time dilation.
- `curvature`: Schwarzschild radius, the shape of space (Flamm), clock rate inside and outside a body, escape speed, light bending.
- `gravity`: clocks on circular orbits, the weak-field split into gravity and speed, clock drift per day, the GPS decomposition.
- `constants`: CODATA and IAU values, unit helpers.

## Learn more

- **Docs:** [aliothbl.github.io/relativityplayground](https://aliothbl.github.io/relativityplayground/) — quickstart, physics notes (model, formulas, units) and API reference.
- **Notebook:** [the twin paradox](notebooks/twin_paradox.ipynb), runs in Google Colab.
- **Accuracy:** checked against arbitrary-precision references (mpmath) and Astropy, with property tests (Hypothesis). The same test vectors drive the website.

MIT licensed.
