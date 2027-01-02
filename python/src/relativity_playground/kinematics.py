"""Kinematics behind the Didactic Lab: velocity addition, the light clock, Lorentz
transformation of events, simultaneity, causal order, relativistic beaming
and light crossing an accelerating elevator.

Speeds are fractions of light speed. Velocities that can point either way (``u``, ``v`` in
:func:`add_velocities`) are signed betas; a frame's speed elsewhere is given keyword-only as
``beta`` or ``gap`` (1 - beta), exactly one of the two, as in :mod:`.special`. Positions are
in metres and times in seconds; a frame moving at ``beta`` moves toward +x.
"""

import math
from dataclasses import dataclass
from typing import Literal

from .constants import SPEED_OF_LIGHT
from .special import _beta_and_gap, _one_minus_beta_squared, doppler_factor

__all__ = [
    "LightClock",
    "add_velocities",
    "beaming",
    "elevator_light_drop",
    "interval_class",
    "light_clock",
    "lorentz_event",
    "newton_shortfall",
    "order_can_flip",
    "simultaneity_offset",
    "spacetime_interval",
]


def _check_addends(u: float, v: float) -> None:
    if not (math.isfinite(u) and -1.0 <= u <= 1.0):
        raise ValueError(f"u must satisfy -1 <= u <= 1, got {u!r}")
    if not (math.isfinite(v) and -1.0 < v < 1.0):
        raise ValueError(f"v must satisfy -1 < v < 1, got {v!r}")


def add_velocities(u: float, v: float) -> float:
    """Speed, as a fraction of c, of something moving at ``u`` inside a frame moving at ``v``.

    w = (u + v) / (1 + u v). ``u`` may be light itself (u = ±1): then w is exactly ±1, for
    every train speed. Example: 0.8 ⊕ 0.5 = 1.3 / 1.4 ≈ 0.929, not 1.3.
    """
    _check_addends(u, v)
    return (u + v) / (1.0 + u * v)


def newton_shortfall(u: float, v: float) -> float:
    """How much the relativistic sum falls short of Newton's, as a fraction of c:
    (u + v) - w = (u + v) u v / (1 + u v), computed without cancellation.

    At 300 km/h + 100 km/h it is about 9.5e-21 of c (≈ 2.9e-12 m/s), so Newton's 400 km/h
    is right to a few picometres per second there.
    """
    _check_addends(u, v)
    uv = u * v
    return (u + v) * uv / (1.0 + uv)


@dataclass(frozen=True, slots=True)
class LightClock:
    """A light clock on a train moving at ``beta``: mirrors ``mirror_distance`` apart.

    A tick is one photon round trip. The half-tick right triangle seen from the platform has
    legs c t0 (= the mirror distance) and v t, and hypotenuse c t, so t = gamma t0.
    """

    proper_tick: float
    """Tick seen on the train, 2 L / c, s."""
    observed_tick: float
    """Tick of the train clock seen from the platform, gamma * proper_tick, s."""
    gamma: float
    rest_leg: float
    """c t0 for half a tick: the mirror distance, m."""
    travel_leg: float
    """v t for half a tick: how far the train moves during one mirror crossing, m."""
    path: float
    """c t for half a tick: the photon's diagonal seen from the platform, m."""


def light_clock(
    mirror_distance: float, *, beta: float | None = None, gap: float | None = None
) -> LightClock:
    """The light clock and its Pythagoras triangle at train speed ``beta``.

    The ratio observed_tick / proper_tick is gamma whatever the mirror distance.
    """
    if not (math.isfinite(mirror_distance) and mirror_distance > 0.0):
        raise ValueError(f"mirror_distance must be finite and > 0, got {mirror_distance!r}")
    b, g = _beta_and_gap(beta, gap)
    gamma = 1.0 / math.sqrt(_one_minus_beta_squared(g))
    half_proper = mirror_distance / SPEED_OF_LIGHT
    half_observed = gamma * half_proper
    return LightClock(
        proper_tick=2.0 * half_proper,
        observed_tick=2.0 * half_observed,
        gamma=gamma,
        rest_leg=mirror_distance,
        travel_leg=b * SPEED_OF_LIGHT * half_observed,
        path=SPEED_OF_LIGHT * half_observed,
    )


def lorentz_event(
    x: float, t: float, *, beta: float | None = None, gap: float | None = None
) -> tuple[float, float]:
    """Coordinates (x', t') of the event (x, t) in a frame moving at ``beta`` toward +x.

    x' = gamma (x - v t), t' = gamma (t - v x / c^2); the origins coincide at t = t' = 0.
    """
    if not (math.isfinite(x) and math.isfinite(t)):
        raise ValueError(f"x and t must be finite, got {x!r}, {t!r}")
    b, g = _beta_and_gap(beta, gap)
    gamma = 1.0 / math.sqrt(_one_minus_beta_squared(g))
    return (
        gamma * (x - b * SPEED_OF_LIGHT * t),
        gamma * (t - b * x / SPEED_OF_LIGHT),
    )


def simultaneity_offset(
    proper_length: float, *, beta: float | None = None, gap: float | None = None
) -> float:
    """Two strikes at the ends of a train of rest length ``proper_length``, simultaneous on
    the platform: how much earlier the front one happens in the train's frame, s.

    Δt' = v L / c^2 (equivalently gamma v L_platform / c^2 with L_platform = L / gamma).
    Example: a 400 m train at 0.5c gives about 0.67 µs.
    """
    if not (math.isfinite(proper_length) and proper_length >= 0.0):
        raise ValueError(f"proper_length must be finite and >= 0, got {proper_length!r}")
    b, _ = _beta_and_gap(beta, gap)
    return b * proper_length / SPEED_OF_LIGHT


def spacetime_interval(dx: float, dt: float) -> float:
    """Invariant interval s^2 = (c dt)^2 - dx^2, m^2, as (c|dt| - |dx|)(c|dt| + |dx|).

    Positive: timelike (one event can cause the other); zero: lightlike; negative: spacelike.
    The same in every frame.
    """
    if not (math.isfinite(dx) and math.isfinite(dt)):
        raise ValueError(f"dx and dt must be finite, got {dx!r}, {dt!r}")
    ct, d = SPEED_OF_LIGHT * abs(dt), abs(dx)
    return (ct - d) * (ct + d)


def interval_class(dx: float, dt: float) -> Literal["timelike", "lightlike", "spacelike"]:
    """Where the second event lies relative to the first one's light cone."""
    s2 = spacetime_interval(dx, dt)
    if s2 > 0.0:
        return "timelike"
    if s2 < 0.0:
        return "spacelike"
    return "lightlike"


def order_can_flip(dx: float, dt: float) -> bool:
    """Whether some observer slower than light sees the two events in the opposite order.

    Only spacelike pairs can flip; timelike and lightlike pairs keep their order for every
    v < c, which is why causality is safe.
    """
    return interval_class(dx, dt) == "spacelike"


def beaming(theta: float = 0.0, *, beta: float | None = None, gap: float | None = None) -> float:
    """Brightness boost of a star seen at angle ``theta`` by an observer moving at ``beta``:
    D^4, with D the Doppler factor of :func:`.special.doppler_factor` (bolometric beaming).

    Ahead it is above 1 (the "headlight"); behind it falls toward 0.
    """
    return doppler_factor(theta, beta=beta, gap=gap) ** 4


def elevator_light_drop(width: float, acceleration: float) -> float:
    """How far a level light beam drops, m, crossing a cabin ``width`` metres wide that has a
    constant ``acceleration`` (m/s^2): Einstein's elevator.

    Seen from outside, the light goes straight and the floor rises by
    (c^2/a) (sqrt(1 + (a t/c)^2) - 1) in t = width / c, the exact motion of constant proper
    acceleration. Written as a t^2 / (1 + sqrt(1 + (a t/c)^2)) it loses no digits and is
    a t^2 / 2 in everyday cases. By the equivalence principle the same drop is seen in a cabin
    at rest where gravity is ``acceleration``. Example: 3 m at 1 g drops 4.9e-16 m.
    """
    if not (math.isfinite(width) and width >= 0.0):
        raise ValueError(f"width must be finite and >= 0, got {width!r}")
    if not (math.isfinite(acceleration) and acceleration >= 0.0):
        raise ValueError(f"acceleration must be finite and >= 0, got {acceleration!r}")
    # x = a t/c, and a t^2 = x * width: no square to overflow. Past any float, the floor keeps
    # up with the light and the drop is the whole width.
    x = (acceleration / SPEED_OF_LIGHT) * (width / SPEED_OF_LIGHT)
    return width if math.isinf(x) else width * (x / (1.0 + math.hypot(1.0, x)))
