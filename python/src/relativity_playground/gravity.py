"""Clocks in gravity: at rest, on circular orbits, and the GPS satellite clock.

SI units throughout (kg, m, m/s, s); physical parameters are keyword-only. A clock at rest at
distance r uses :func:`relativity_playground.curvature.clock_rate`; this module adds moving
clocks on circular orbits and the weak-field split into a gravity and a speed term.

Exact rate on a circular Schwarzschild orbit of radius r, relative to a clock far away::

    dtau/dt = sqrt(1 - 3GM / (r c^2)) = sqrt(1 - 3 r_s / (2 r))     r > 3/2 r_s

Weak field (GM / (r c^2) and v^2 / c^2 both small), to first order::

    dtau/dt ~ 1 - GM / (r c^2) - v^2 / (2 c^2)
                  `-- gravity --'  `- speed -'

Rates are close to 1, so this module works with *shifts* (rate - 1, negative = slower) and
*deficits* (1 - rate) computed without catastrophic cancellation. A difference of two rates
within a factor 2 of each other is exact in floating point (Sterbenz lemma), and
:func:`drift_per_day` relies on that.
"""

import math
from dataclasses import dataclass

from .constants import (
    EARTH_GM,
    EARTH_RADIUS,
    GRAVITATIONAL_CONSTANT,
    SECONDS_PER_DAY,
    SPEED_OF_LIGHT,
)
from .curvature import schwarzschild_radius

__all__ = [
    "GPS_ORBIT_RADIUS",
    "GpsDrift",
    "WeakField",
    "circular_orbit_speed",
    "drift_per_day",
    "gps_drift",
    "orbit_clock_rate",
    "weak_field_terms",
]

GPS_ORBIT_RADIUS = 26_560e3
"""Radius of a GPS satellite's orbit (semi-major axis, about 20,200 km altitude), in m."""

_C2 = SPEED_OF_LIGHT * SPEED_OF_LIGHT


def _radius(r: float, r_s: float) -> float:
    if not (math.isfinite(r) and r > 0.0):
        raise ValueError(f"r must be finite and > 0, got {r!r}")
    if r < r_s:
        raise ValueError(f"r must be >= the Schwarzschild radius {r_s!r} m, got {r!r}")
    return r


def orbit_clock_rate(r: float, *, mass: float) -> float:
    """Rate dtau/dt of a clock on a circular orbit of radius r, relative to a clock far away.

    Exact Schwarzschild result sqrt(1 - 3 r_s / (2 r)); it includes both gravity and the
    orbital speed. No circular orbit exists at r <= 3/2 r_s (the photon sphere): ValueError.
    """
    r_s = schwarzschild_radius(mass)
    _radius(r, r_s)
    if r <= 1.5 * r_s:
        raise ValueError(
            f"no circular orbit at r = {r!r} m: it must be beyond the photon sphere "
            f"3/2 r_s = {1.5 * r_s!r} m"
        )
    return math.sqrt((r - 1.5 * r_s) / r)


def circular_orbit_speed(r: float, *, mass: float) -> float:
    """Newtonian circular orbit speed sqrt(GM / r), in m/s: the v of the weak-field speed term.

    ISS (about 420 km up): about 7.66 km/s; GPS: about 3.87 km/s.
    """
    _radius(r, schwarzschild_radius(mass))
    return math.sqrt(GRAVITATIONAL_CONSTANT * mass / r)


@dataclass(frozen=True)
class WeakField:
    """Fractional clock-rate shifts (rate - 1) relative to a clock at rest far away.

    Each is negative (the clock runs slower); ``total`` is their sum.
    """

    gravity: float
    speed: float
    total: float


def weak_field_terms(r: float, v: float, *, mass: float) -> WeakField:
    """Weak-field split of a clock's rate shift: gravity -GM/(r c^2), speed -v^2/(2 c^2).

    Valid when both are small (anywhere in the Solar System). v is the clock's speed in m/s,
    0 <= v < c.
    """
    r_s = schwarzschild_radius(mass)
    _radius(r, r_s)
    if not (math.isfinite(v) and 0.0 <= v < SPEED_OF_LIGHT):
        raise ValueError(f"v must be finite and in [0, c), got {v!r}")
    gravity = -0.5 * r_s / r
    speed = -0.5 * v * v / _C2
    return WeakField(gravity=gravity, speed=speed, total=gravity + speed)


def drift_per_day(rate_a: float, rate_b: float) -> float:
    """Seconds per day that clock a gains on clock b (negative: a falls behind).

    (rate_a - rate_b) x 86,400 s. When the rates are within a factor 2 of each other (any
    two clocks outside extreme gravity) the subtraction is exact (Sterbenz lemma): all the
    precision is in the rates you pass in.
    """
    for name, rate in (("rate_a", rate_a), ("rate_b", rate_b)):
        if not (math.isfinite(rate) and 0.0 < rate <= 1.0):
            raise ValueError(f"{name} must be in (0, 1], got {rate!r}")
    return (rate_a - rate_b) * SECONDS_PER_DAY


@dataclass(frozen=True)
class GpsDrift:
    """A GPS satellite clock against a clock at sea level, per day.

    ``gravity``, ``speed`` and ``net`` are in microseconds per day (positive: the satellite
    clock runs fast); ``position_error`` is net x c, the ranging error per day in m if the
    clocks were not corrected.
    """

    gravity: float
    speed: float
    net: float
    position_error: float


def gps_drift() -> GpsDrift:
    """The textbook GPS decomposition: about +45.7 (gravity), -7.2 (speed), +38.5 us/day.

    Weak field, circular orbit of radius :data:`GPS_ORBIT_RADIUS`, ground clock at
    EARTH_RADIUS. Earth's rotation, oblateness and orbit eccentricity are left out, so the
    figures differ from published ones (+45.9, -7.2, +38.7 us/day with them) by under
    1 us/day.
    """
    gm_c2 = EARTH_GM / _C2
    # GM/c^2 (1/R - 1/r), written as a single product: no cancellation.
    gravity = gm_c2 * (GPS_ORBIT_RADIUS - EARTH_RADIUS) / (EARTH_RADIUS * GPS_ORBIT_RADIUS)
    speed = -0.5 * EARTH_GM / GPS_ORBIT_RADIUS / _C2
    net = gravity + speed
    day_us = SECONDS_PER_DAY * 1e6
    return GpsDrift(
        gravity=gravity * day_us,
        speed=speed * day_us,
        net=net * day_us,
        position_error=net * SECONDS_PER_DAY * SPEED_OF_LIGHT,
    )
