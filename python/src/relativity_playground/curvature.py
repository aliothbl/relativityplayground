"""Curved spacetime around one non-rotating spherical body (Schwarzschild solution).

Everything is in SI units: masses in kg, distances in m (``r`` measured from the centre),
speeds in m/s, angles in radians. Physical parameters are keyword-only.

A body is given by ``mass`` and, optionally, ``radius``:

* ``radius=None`` is a black hole (or any point mass seen from outside): only the exterior
  solution exists, and ``r`` must be at least the Schwarzschild radius r_s.
* A finite ``radius`` is a uniform-density star or planet. It must exceed Buchdahl's limit,
  9/8 r_s: no static body can be more compact, it would collapse into a black hole. Inside
  (``r < radius``) the interior Schwarzschild solution applies.

Shape (Flamm's paraboloid outside, a spherical cap inside joined smoothly at the surface)::

    z(r) = 2 sqrt(r_s (r - r_s))         r >= R
    z(r) = C - sqrt(a^2 - r^2)           r <  R,   a = sqrt(R^3 / r_s)

Clock rate dtau/dt relative to a clock far away::

    sqrt(1 - r_s / r)                                      r >= R
    3/2 sqrt(1 - r_s / R) - 1/2 sqrt(1 - r_s r^2 / R^3)    r <  R

Each expression is evaluated in a form that avoids catastrophic cancellation: the inside
height of a weakly curved body (Earth: C is ~1e11 m, the result ~1e2 m) and the clock
deficit 1 - sqrt(1 - x) for tiny x (Earth's surface: x ~ 1e-9).
"""

import math

from .constants import GRAVITATIONAL_CONSTANT, JULIAN_YEAR, SPEED_OF_LIGHT

__all__ = [
    "buchdahl_radius",
    "clock_rate",
    "escape_speed",
    "flamm_height",
    "flamm_slope",
    "light_bending",
    "schwarzschild_radius",
    "seconds_lost_per_year",
]


def _positive(name: str, value: float) -> float:
    if not (math.isfinite(value) and value > 0.0):
        raise ValueError(f"{name} must be finite and > 0, got {value!r}")
    return value


def schwarzschild_radius(mass: float) -> float:
    """Schwarzschild radius r_s = 2GM / c^2, in m (Earth: about 8.87 mm; Sun: about 2.95 km)."""
    _positive("mass", mass)
    return 2.0 * GRAVITATIONAL_CONSTANT * mass / (SPEED_OF_LIGHT * SPEED_OF_LIGHT)


def buchdahl_radius(mass: float) -> float:
    """Smallest radius of any static body of this mass, 9/8 r_s (Buchdahl's limit), in m."""
    return 1.125 * schwarzschild_radius(mass)


def _body(mass: float, radius: float | None) -> float:
    """Validate a body; return its r_s."""
    r_s = schwarzschild_radius(mass)
    if radius is not None:
        _positive("radius", radius)
        if radius <= 1.125 * r_s:
            raise ValueError(
                f"radius {radius!r} m is within Buchdahl's limit 9/8 r_s = {1.125 * r_s!r} m: "
                "no static body is that compact, it would be a black hole (pass radius=None)"
            )
    return r_s


def _distance(r: float, r_s: float, radius: float | None) -> bool:
    """Validate r; return True when r is inside the body."""
    if not (math.isfinite(r) and r >= 0.0):
        raise ValueError(f"r must be finite and >= 0, got {r!r}")
    inside = radius is not None and r < radius
    if not inside and r < r_s:
        raise ValueError(
            f"r must be >= the Schwarzschild radius {r_s!r} m outside a body, got {r!r}"
        )
    return inside


def _deficit(x: float) -> float:
    """1 - sqrt(1 - x) without cancellation for small x."""
    return x / (1.0 + math.sqrt(1.0 - x))


def flamm_height(r: float, *, mass: float, radius: float | None = None) -> float:
    """Height z(r) of the equatorial slice of space (embedding diagram), in m.

    Outside: Flamm's paraboloid, z = 0 at r = r_s. Inside a body: the spherical cap that
    meets it at r = R with the same height and slope. Heights grow outwards.
    """
    r_s = _body(mass, radius)
    if not _distance(r, r_s, radius):
        return 2.0 * math.sqrt(r_s * (r - r_s))
    assert radius is not None
    a2 = radius**3 / r_s
    at_surface = math.sqrt(radius * radius * (radius - r_s) / r_s)  # sqrt(a^2 - R^2)
    here = math.sqrt(a2 - r * r)  # sqrt(a^2 - r^2)
    # C - sqrt(a^2 - r^2) with C = z_out(R) + sqrt(a^2 - R^2); the difference of square
    # roots is rewritten as -(R^2 - r^2) / (sum) so nothing cancels.
    return 2.0 * math.sqrt(r_s * (radius - r_s)) - (radius - r) * (radius + r) / (at_surface + here)


def flamm_slope(r: float, *, mass: float, radius: float | None = None) -> float:
    """Slope dz/dr of :func:`flamm_height` (dimensionless); infinite at r = r_s."""
    r_s = _body(mass, radius)
    if not _distance(r, r_s, radius):
        return math.inf if r == r_s else math.sqrt(r_s / (r - r_s))
    assert radius is not None
    return r / math.sqrt(radius**3 / r_s - r * r)


def clock_rate(r: float, *, mass: float, radius: float | None = None) -> float:
    """Clock rate dtau/dt at distance r, relative to a clock far away (0 < rate <= 1).

    Neutron star of 1.4 solar masses and 12 km radius: about 0.81 at its surface.
    """
    r_s = _body(mass, radius)
    if not _distance(r, r_s, radius):
        return math.sqrt((r - r_s) / r)
    assert radius is not None
    return 1.5 * math.sqrt(1.0 - r_s / radius) - 0.5 * math.sqrt(1.0 - r_s * r * r / radius**3)


def seconds_lost_per_year(r: float, *, mass: float, radius: float | None = None) -> float:
    """Seconds a clock at r falls behind a far-away clock per Julian year: (1 - rate) * year.

    Earth at sea level: about 0.022 s; the Sun's photosphere: about 67 s.
    """
    r_s = _body(mass, radius)
    if not _distance(r, r_s, radius):
        return JULIAN_YEAR * _deficit(r_s / r)
    assert radius is not None
    deficit = 1.5 * _deficit(r_s / radius) - 0.5 * _deficit(r_s * r * r / radius**3)
    return JULIAN_YEAR * deficit


def escape_speed(r: float, *, mass: float) -> float:
    """Escape speed c sqrt(r_s / r) at distance r >= r_s from the centre, in m/s (c at r_s)."""
    r_s = schwarzschild_radius(mass)
    _distance(r, r_s, None)
    return SPEED_OF_LIGHT * math.sqrt(r_s / r)


def light_bending(b: float, *, mass: float) -> float:
    """Deflection 2 r_s / b of a light ray passing at distance b, in radians.

    The weak-field result (b much larger than r_s), confirmed by the 1919 eclipse: light
    grazing the Sun bends by about 1.75 arcseconds.
    """
    _positive("b", b)
    return 2.0 * schwarzschild_radius(mass) / b
