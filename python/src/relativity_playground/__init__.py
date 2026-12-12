"""relativity-playground: exact relativity formulas behind relativityplayground.com."""

from . import constants, curvature, gravity, special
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
from .gravity import (
    GPS_ORBIT_RADIUS,
    GpsDrift,
    WeakField,
    circular_orbit_speed,
    drift_per_day,
    gps_drift,
    orbit_clock_rate,
    weak_field_terms,
)
from .special import TripTimes, TwinAges, dilated_time, lorentz_factor, trip_times, twin_ages

__version__ = "0.2.0"

__all__ = [
    "GPS_ORBIT_RADIUS",
    "GpsDrift",
    "TripTimes",
    "TwinAges",
    "WeakField",
    "__version__",
    "buchdahl_radius",
    "circular_orbit_speed",
    "clock_rate",
    "constants",
    "curvature",
    "dilated_time",
    "drift_per_day",
    "escape_speed",
    "flamm_height",
    "flamm_slope",
    "gps_drift",
    "gravity",
    "light_bending",
    "lorentz_factor",
    "orbit_clock_rate",
    "schwarzschild_radius",
    "seconds_lost_per_year",
    "special",
    "trip_times",
    "twin_ages",
    "weak_field_terms",
]
