"""Physical constants and unit conversions, in SI units.

Special-relativity values are exact by definition (SI 2019, IAU 2012). Gravity needs the
measured constant G (CODATA 2018) and IAU 2015 nominal values for the Sun and the Earth
(Resolution B3): masses are the nominal mass parameters GM divided by G. Every function in
this package works in SI internally; convert at the edge with the helpers below.
"""

from typing import Final

SPEED_OF_LIGHT: Final[float] = 299_792_458.0
"""Speed of light in vacuum, m/s (exact, SI)."""

SECONDS_PER_DAY: Final[float] = 86_400.0

JULIAN_YEAR: Final[float] = 365.25 * SECONDS_PER_DAY
"""Julian year, s (exact, IAU). The year used everywhere in this package."""

LIGHT_YEAR: Final[float] = SPEED_OF_LIGHT * JULIAN_YEAR
"""Light-year, m: distance light travels in one Julian year (exact, IAU)."""

KILOMETER: Final[float] = 1_000.0
"""Kilometre, m."""

ASTRONOMICAL_UNIT: Final[float] = 149_597_870_700.0
"""Astronomical unit, m (exact, IAU 2012)."""

GRAVITATIONAL_CONSTANT: Final[float] = 6.674_30e-11
"""Newtonian constant of gravitation G, m^3 kg^-1 s^-2 (CODATA 2018, measured)."""

SUN_GM: Final[float] = 1.327_124_4e20
"""Nominal solar mass parameter GM, m^3/s^2 (IAU 2015 B3)."""

SUN_MASS: Final[float] = SUN_GM / GRAVITATIONAL_CONSTANT
"""Solar mass, kg: nominal GM / G (about 1.989e30)."""

SUN_RADIUS: Final[float] = 6.957e8
"""Nominal solar radius (photosphere), m (IAU 2015 B3)."""

EARTH_GM: Final[float] = 3.986_004e14
"""Nominal terrestrial mass parameter GM, m^3/s^2 (IAU 2015 B3)."""

EARTH_MASS: Final[float] = EARTH_GM / GRAVITATIONAL_CONSTANT
"""Earth mass, kg: nominal GM / G (about 5.972e24)."""

EARTH_RADIUS: Final[float] = 6.378_1e6
"""Nominal equatorial Earth radius (sea level), m (IAU 2015 B3)."""

STANDARD_GRAVITY: Final[float] = 9.806_65
"""Standard acceleration of gravity g, m/s^2 (exact, CGPM 1901)."""


def light_years_to_meters(light_years: float) -> float:
    """Convert a distance in light-years to metres."""
    return light_years * LIGHT_YEAR


def kilometers_to_meters(kilometers: float) -> float:
    """Convert a distance in kilometres to metres."""
    return kilometers * KILOMETER


def seconds_to_years(seconds: float) -> float:
    """Convert a duration in seconds to Julian years."""
    return seconds / JULIAN_YEAR


def years_to_seconds(years: float) -> float:
    """Convert a duration in Julian years to seconds."""
    return years * JULIAN_YEAR
