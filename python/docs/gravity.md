# Clocks in gravity

The `gravity` module answers "how fast does a clock tick *there*?" for clocks at rest and for clocks on circular orbits. It also splits the effect into a **gravity** part and a **speed** part, the way the GPS system has to. A clock at rest uses [`clock_rate`](curvature.md) from the curvature module; this module adds moving clocks.

## Formulas

The Schwarzschild radius is $r_s = 2GM/c^2$. Rates are $d\tau/dt$, relative to a clock at rest far away.

**At rest** at distance $r$ (curvature module):

$$
\frac{d\tau}{dt} = \sqrt{1 - \frac{r_s}{r}}
$$

**On a circular orbit** of radius $r$ (exact Schwarzschild result; it includes the orbital speed):

$$
\frac{d\tau}{dt} = \sqrt{1 - \frac{3GM}{rc^2}} = \sqrt{1 - \frac{3 r_s}{2r}}, \qquad r > \tfrac{3}{2} r_s
$$

No circular orbit exists at or inside the photon sphere, $r \le \tfrac{3}{2} r_s$: `orbit_clock_rate` raises `ValueError` there.

**Weak field** (anywhere in the Solar System), to first order. The two terms are returned separately by `weak_field_terms`:

$$
\frac{d\tau}{dt} \approx 1 \underbrace{- \frac{GM}{rc^2}}_{\text{gravity}} \underbrace{- \frac{v^2}{2c^2}}_{\text{speed}}
$$

`circular_orbit_speed` gives the Newtonian orbit speed $v = \sqrt{GM/r}$ for the speed term.

## The GPS clock

A GPS satellite orbits at $r = 26{,}560$ km. Against a clock at sea level, its clock:

- runs **fast** because gravity is weaker up there: about **+45.7 µs/day**;
- runs **slow** because it moves at about 3.87 km/s: about **−7.2 µs/day**;
- so it gains about **+38.4 µs/day** in total.

```python
from relativity_playground import gps_drift

d = gps_drift()
print(d.gravity, d.speed, d.net)  # 45.65..., -7.21..., 38.43... (microseconds per day)
print(d.position_error / 1e3)     # 11.5... km per day if nobody corrected the clocks
```

Light travels about 300 m per microsecond, so an uncorrected 38 µs/day would put your position off by about 11.5 km after one day. The real system corrects it: the satellite clocks are set to tick slightly slower before launch.

**Model.** Weak field, circular orbit, a ground clock at the equatorial radius, and no Earth rotation, oblateness or orbit eccentricity. Published figures that include those effects (+45.9, −7.2, +38.7 µs/day) differ by under 1 µs/day.

## Comparing two clocks

`drift_per_day(rate_a, rate_b)` gives the seconds per day that clock *a* gains on clock *b*. When the two rates are within a factor 2 of each other the subtraction is exact in floating point, so all the precision is in the rates you pass in.

```python
from relativity_playground import circular_orbit_speed, weak_field_terms, constants as k

iss_r = k.EARTH_RADIUS + 420e3
iss = weak_field_terms(iss_r, circular_orbit_speed(iss_r, mass=k.EARTH_MASS), mass=k.EARTH_MASS)
ground = weak_field_terms(k.EARTH_RADIUS, 0.0, mass=k.EARTH_MASS)
print((iss.total - ground.total) * 86400e6)  # about -24.5 us/day: on the ISS, speed wins
```

## Reference values

| Case | Value |
|---|---|
| GPS clock vs sea level | +45.7 (gravity), −7.2 (speed), +38.4 µs/day net |
| GPS ranging error, uncorrected | about 11.5 km per day |
| ISS orbit speed (420 km up) | 7.66 km/s |
| Clock at 1.01 r_s from a black hole | rate 0.0995 |

## API reference

::: relativity_playground.gravity
