# Quickstart

All functions work in SI units (metres, seconds). Convert at the edges with the helpers in `relativity_playground.constants`.

## A trip

```python
from relativity_playground import trip_times, constants as k

t = trip_times(k.light_years_to_meters(4.24), beta=0.99)
k.seconds_to_years(t.earth)     # 4.2828... years pass on Earth
k.seconds_to_years(t.traveler)  # 0.6042... years pass on board
t.gamma                         # 7.0888...: each traveler second is about 7 Earth seconds
```

Speeds are keyword-only, given as a fraction of light speed: `beta = v / c`.

## The twin paradox

One twin flies to Proxima Centauri and back at 99% of light speed; the other stays home. Both start at 20.

```python
from relativity_playground import twin_ages, constants as k

ages = twin_ages(k.light_years_to_meters(4.24), beta=0.99)
ages.traveler       # 21.2...
ages.stay_at_home   # 28.56...
```

Starting ages default to 20; pass `traveler_age=` and `stay_at_home_age=` to change them.

## Near light speed: use `gap`

At 99.9999% of light speed, `beta = 0.999999` already loses digits in floating point, and `1 - beta**2` loses more. Pass the gap to light speed instead, `gap = 1 - beta`:

```python
from relativity_playground import lorentz_factor

lorentz_factor(gap=1e-6)   # 707.1069579633091 (exact to the last digit)
lorentz_factor(gap=1e-12)  # 707106.78...
```

Every function accepts exactly one of `beta=` or `gap=`. Internally `1 - beta**2` is always computed as `gap * (2 - gap)`.

## Time dilation of a moving clock

```python
from relativity_playground import dilated_time

dilated_time(2.2e-6, beta=0.995)  # a muon's 2.2 µs lifetime, seen from the ground: ~22 µs
```

## Errors

Invalid inputs raise `ValueError`: a speed outside `0 ≤ beta < 1` (or `0 < gap ≤ 1`), both or neither of `beta`/`gap`, a negative or non-finite distance or age, or a trip at zero speed.
