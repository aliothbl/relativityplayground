"""relativity-playground: exact relativity formulas behind relativityplayground.com."""

from . import constants, curvature, special
from .curvature import (
    buchdahl_radius,
    clock_rate,
    escape_speed,
    flamm_height,
    flamm_slope,
    light_bending,
    schwarzschild_radius,
    seconds_lost_per_year,
)
from .special import TripTimes, TwinAges, dilated_time, lorentz_factor, trip_times, twin_ages

__version__ = "0.1.0.dev0"

__all__ = [
    "TripTimes",
    "TwinAges",
    "__version__",
    "buchdahl_radius",
    "clock_rate",
    "constants",
    "curvature",
    "dilated_time",
    "escape_speed",
    "flamm_height",
    "flamm_slope",
    "light_bending",
    "lorentz_factor",
    "schwarzschild_radius",
    "seconds_lost_per_year",
    "special",
    "trip_times",
    "twin_ages",
]
