# Kinematics: why relativity works

The `kinematics` module holds the formulas behind the Didactic Lab on [relativityplayground.com](https://relativityplayground.com): light has the same speed for everyone, and everything else follows from that.

Speeds are fractions of light speed. In `add_velocities` both speeds are signed (negative means toward −x). Elsewhere the frame's speed is `beta=` (v / c) or `gap=` (1 − β), keyword-only, as in `special`. Positions are in metres and times in seconds, and a frame moving at β moves toward +x.

## Adding velocities

A ball thrown at u inside a train moving at v does not move at u + v:

$$
w = \frac{u + v}{1 + uv/c^2}
$$

```python
from relativity_playground import add_velocities, newton_shortfall

add_velocities(0.5, 0.8)  # 0.9286...: 92.9% of c, not 130%
add_velocities(1.0, 0.8)  # 1.0 exactly: light is c for the platform too
newton_shortfall(0.5, 0.8)  # 0.3714...: how far below Newton's 1.3
```

At everyday speeds Newton is right to many decimals. For a ball at 100 km/h on a train at 300 km/h, `newton_shortfall` is about 9.5 × 10⁻²¹ of c, a few picometres per second. It is computed as (u + v) uv / (1 + uv), so those digits are real and not rounding noise.

## The light clock

Two mirrors a distance L apart, with a photon bouncing between them: each round trip is a tick. Seen from the platform, the photon on a moving train travels a diagonal. Light keeps the same speed, so each tick takes longer. Pythagoras on half a tick gives the Lorentz factor:

$$
(ct)^2 = (ct_0)^2 + (vt)^2 \;\Rightarrow\; t = \frac{t_0}{\sqrt{1 - v^2/c^2}} = \gamma\, t_0
$$

```python
from relativity_playground import light_clock

clock = light_clock(1.0, beta=0.6)
clock.gamma  # 1.25: 4 train ticks for every 5 on the platform
clock.rest_leg, clock.travel_leg, clock.path  # 1.0, 0.75, 1.25 (m): the 3-4-5 triangle
```

The ratio `observed_tick / proper_tick` is γ whatever the mirror distance.

## Events in another frame

The Lorentz transformation gives an event's coordinates (x′, t′) in a frame moving at v:

$$
x' = \gamma\,(x - vt) \qquad t' = \gamma\left(t - \frac{vx}{c^2}\right)
$$

```python
from relativity_playground import lorentz_event

lorentz_event(1000.0, 1e-6, beta=0.5)  # (981.6 m, -0.77 µs): before the origin event
```

## Simultaneity

Two lightning strikes hit the ends of a train of rest length L, at the same time for the platform. In the train's frame, the front strike comes first by

$$
\Delta t' = \frac{vL}{c^2}
$$

```python
from relativity_playground import simultaneity_offset

simultaneity_offset(400.0, beta=0.5)  # 6.67e-07 s: about 0.67 µs
```

## Causality

The interval s² = (c Δt)² − Δx² is the same in every frame. If it is positive (timelike), one event can cause the other, and every observer slower than light sees them in the same order. If it is negative (spacelike), some observer sees them swapped.

```python
from relativity_playground import interval_class, order_can_flip, spacetime_interval

interval_class(100.0, 1e-6)  # 'timelike': 100 m apart, 1 µs apart (light covers 300 m)
order_can_flip(1000.0, 1e-6)  # True: 1 km is beyond the light cone
spacetime_interval(299_792_458.0, 1.0)  # 0.0: lightlike
```

## Beaming

Light from the front is not only bluer but also much brighter. The bolometric brightness grows as the Doppler factor to the fourth power:

```python
from relativity_playground import beaming

beaming(0.0, beta=0.5)  # 9.0: straight ahead, D = √3
beaming(3.141592653589793, beta=0.5)  # 0.111: straight behind
```

## Einstein's elevator

A cabin accelerates upward while a light beam crosses it. Seen from outside, the light goes straight and the floor rises to meet it; seen from inside, the beam drops. Inside a closed cabin, resting on a planet feels the same, so light drops there too:

```python
from relativity_playground import elevator_light_drop
from relativity_playground.constants import STANDARD_GRAVITY

elevator_light_drop(3.0, STANDARD_GRAVITY)  # 4.9e-16 m: smaller than a proton
```
