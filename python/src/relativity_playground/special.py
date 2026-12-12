"""Special relativity: Lorentz factor, trip times, the twin paradox and what a traveler sees.

Speeds are given as a fraction of light speed, either as ``beta`` (v / c) or as ``gap``
(1 - beta), keyword-only, exactly one of the two. Near light speed pass ``gap``: a value
like 1e-9 cannot be represented as ``beta`` without losing most of its digits.

1 - beta**2 is always computed as gap * (2 - gap), i.e. (1 - beta)(1 + beta), which keeps
full precision as beta approaches 1.

Model: constant speed, instant acceleration (turnaround included for round trips).

Viewing angles (Doppler, aberration) are in radians, measured from the direction of motion:
0 is straight ahead, pi straight behind.
"""

import math
from dataclasses import dataclass

from .constants import JULIAN_YEAR, SPEED_OF_LIGHT

__all__ = [
    "TripTimes",
    "TwinAges",
    "aberration_angle",
    "contracted_length",
    "dilated_time",
    "doppler_factor",
    "lorentz_factor",
    "observed_wavelength",
    "speed_gap",
    "trip_times",
    "twin_ages",
]


def speed_gap(*, beta: float | None = None, gap: float | None = None) -> float:
    """Return the gap to light speed, 1 - beta, from exactly one of ``beta`` or ``gap``.

    Raises ``ValueError`` unless 0 <= beta < 1 (equivalently 0 < gap <= 1).
    """
    if (beta is None) == (gap is None):
        raise ValueError("pass exactly one of beta= or gap=")
    if beta is not None:
        if not (math.isfinite(beta) and 0.0 <= beta < 1.0):
            raise ValueError(f"beta must satisfy 0 <= beta < 1, got {beta!r}")
        return 1.0 - beta
    assert gap is not None
    if not (math.isfinite(gap) and 0.0 < gap <= 1.0):
        raise ValueError(f"gap must satisfy 0 < gap <= 1, got {gap!r}")
    return gap


def _beta_and_gap(beta: float | None, gap: float | None) -> tuple[float, float]:
    """Validated (beta, gap) keeping the caller's own value exact.

    Converting a small beta to gap and back (1 - (1 - beta)) loses digits, so the given
    beta is kept as is and only the other one is derived.
    """
    g = speed_gap(beta=beta, gap=gap)
    return (beta if beta is not None else 1.0 - g), g


def _one_minus_beta_squared(gap: float) -> float:
    # (1 - beta)(1 + beta) with beta = 1 - gap; never 1 - beta**2 (P-7).
    return gap * (2.0 - gap)


def lorentz_factor(*, beta: float | None = None, gap: float | None = None) -> float:
    """Lorentz factor gamma = 1 / sqrt(1 - beta**2)."""
    g = speed_gap(beta=beta, gap=gap)
    return 1.0 / math.sqrt(_one_minus_beta_squared(g))


def dilated_time(
    proper_time: float, *, beta: float | None = None, gap: float | None = None
) -> float:
    """Time elapsed in the rest frame while a clock moving at ``beta`` ticks ``proper_time``.

    Example: a muon's 2.2 µs lifetime lasts gamma * 2.2 µs as seen from the ground.
    Same unit in and out.
    """
    if not (math.isfinite(proper_time) and proper_time >= 0.0):
        raise ValueError(f"proper_time must be finite and >= 0, got {proper_time!r}")
    return proper_time * lorentz_factor(beta=beta, gap=gap)


@dataclass(frozen=True, slots=True)
class TripTimes:
    """Durations of a trip in seconds, plus the Lorentz factor of the cruise speed."""

    earth: float
    """Time elapsed on Earth (rest frame of origin and destination), s."""
    traveler: float
    """Time elapsed on board, s."""
    difference: float
    """earth - traveler, s, computed without cancellation (exact at everyday speeds too)."""
    gamma: float


def trip_times(
    distance: float,
    *,
    beta: float | None = None,
    gap: float | None = None,
    round_trip: bool = False,
) -> TripTimes:
    """Earth and traveler durations of a trip over ``distance`` metres at constant speed.

    t_earth = d / v, t_traveler = t_earth / gamma. With ``round_trip`` the distance is
    covered twice. The speed must be above zero (gap < 1).
    """
    if not (math.isfinite(distance) and distance >= 0.0):
        raise ValueError(f"distance must be finite and >= 0, got {distance!r}")
    b, g = _beta_and_gap(beta, gap)
    if g >= 1.0:
        raise ValueError("speed must be above zero for a trip")
    one_minus_b2 = _one_minus_beta_squared(g)
    root = math.sqrt(one_minus_b2)
    path = 2.0 * distance if round_trip else distance
    earth = path / (b * SPEED_OF_LIGHT)
    return TripTimes(
        earth=earth,
        traveler=earth * root,
        # earth * (1 - sqrt(1 - b^2)) without cancellation: b^2 / (1 + sqrt(1 - b^2)).
        difference=earth * (b * b) / (1.0 + root),
        gamma=1.0 / root,
    )


@dataclass(frozen=True, slots=True)
class TwinAges:
    """Ages in Julian years when the traveling twin gets back home."""

    traveler: float
    stay_at_home: float


def twin_ages(
    distance: float,
    *,
    beta: float | None = None,
    gap: float | None = None,
    traveler_age: float = 20.0,
    stay_at_home_age: float = 20.0,
) -> TwinAges:
    """Ages of both twins after a round trip to a destination ``distance`` metres away.

    Starting ages are in Julian years (default 20 each).
    """
    for name, age in (("traveler_age", traveler_age), ("stay_at_home_age", stay_at_home_age)):
        if not (math.isfinite(age) and age >= 0.0):
            raise ValueError(f"{name} must be finite and >= 0, got {age!r}")
    t = trip_times(distance, beta=beta, gap=gap, round_trip=True)
    return TwinAges(
        traveler=traveler_age + t.traveler / JULIAN_YEAR,
        stay_at_home=stay_at_home_age + t.earth / JULIAN_YEAR,
    )


def contracted_length(
    length: float, *, beta: float | None = None, gap: float | None = None
) -> float:
    """Length along the motion as measured by a traveler moving at ``beta``: L0 / gamma.

    ``length`` is the rest length (e.g. the Earth-star distance in the Earth frame); same unit
    in and out. Example: 4.24 ly at 99% of c is about 0.60 ly for the traveler.
    """
    if not (math.isfinite(length) and length >= 0.0):
        raise ValueError(f"length must be finite and >= 0, got {length!r}")
    g = speed_gap(beta=beta, gap=gap)
    return length * math.sqrt(_one_minus_beta_squared(g))


def _check_angle(name: str, theta: float) -> None:
    if not (math.isfinite(theta) and 0.0 <= theta <= math.pi):
        raise ValueError(f"{name} must satisfy 0 <= {name} <= pi, got {theta!r}")


def doppler_factor(
    theta: float = 0.0, *, beta: float | None = None, gap: float | None = None
) -> float:
    """Observed / emitted frequency of light from a source at rest (a star), as seen by an
    observer moving at ``beta``, looking at angle ``theta`` from the direction of motion.

    D = 1 / (gamma (1 - beta cos theta)), with ``theta`` measured in the observer's frame
    (where the light is seen to come from). D > 1 is a blueshift. Straight ahead (theta = 0)
    D = sqrt((1 + beta) / (1 - beta)); straight behind (theta = pi) it is the inverse.

    1 - beta cos theta is computed as 2 sin^2(theta / 2) + gap cos theta, exact near c.
    """
    _check_angle("theta", theta)
    g = speed_gap(beta=beta, gap=gap)
    half = math.sin(0.5 * theta)
    return math.sqrt(_one_minus_beta_squared(g)) / (2.0 * half * half + g * math.cos(theta))


def observed_wavelength(
    wavelength: float,
    theta: float = 0.0,
    *,
    beta: float | None = None,
    gap: float | None = None,
) -> float:
    """Wavelength seen by the moving observer: wavelength / doppler_factor(theta).

    Same unit in and out. Example: 500 nm straight ahead at 50% of c is about 289 nm
    (ultraviolet); straight behind, about 866 nm (infrared).
    """
    if not (math.isfinite(wavelength) and wavelength > 0.0):
        raise ValueError(f"wavelength must be finite and > 0, got {wavelength!r}")
    return wavelength / doppler_factor(theta, beta=beta, gap=gap)


def aberration_angle(theta: float, *, beta: float | None = None, gap: float | None = None) -> float:
    """Angle from the direction of motion at which an observer moving at ``beta`` sees a star
    that lies at angle ``theta`` in the rest frame (radians, both in [0, pi]).

    cos theta' = (cos theta + beta) / (1 + beta cos theta), computed in the half-angle form
    tan(theta' / 2) = sqrt(gap / (2 - gap)) tan(theta / 2), which keeps full precision near c.
    Every star moves toward the front (theta' <= theta): the "tunnel" seen near light speed.
    """
    _check_angle("theta", theta)
    g = speed_gap(beta=beta, gap=gap)
    if theta == math.pi:
        return math.pi
    return 2.0 * math.atan(math.sqrt(g / (2.0 - g)) * math.tan(0.5 * theta))
