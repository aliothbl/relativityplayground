"""Generate the shared test vectors that the website's TypeScript mirror must reproduce.

Usage (from ``python/``)::

    python -m relativity_playground.vectors            # write test-vectors.json
    python -m relativity_playground.vectors --check    # fail if the file is stale

Every expected value is this package's own output, and the reference tests pin that output
to known physics. Inputs are written as decimal literals so the file is byte-identical on
every platform. Floats are serialised with ``repr`` (shortest round-trip form).
"""

from __future__ import annotations

import argparse
import json
import sys
from collections.abc import Iterator
from pathlib import Path
from typing import Any

from . import __version__
from .constants import (
    ASTRONOMICAL_UNIT,
    EARTH_MASS,
    EARTH_RADIUS,
    KILOMETER,
    LIGHT_YEAR,
    SPEED_OF_LIGHT,
    STANDARD_GRAVITY,
    SUN_MASS,
    SUN_RADIUS,
)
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
    circular_orbit_speed,
    drift_per_day,
    gps_drift,
    orbit_clock_rate,
    weak_field_terms,
)
from .kinematics import (
    add_velocities,
    beaming,
    elevator_light_drop,
    light_clock,
    lorentz_event,
    newton_shortfall,
    simultaneity_offset,
    spacetime_interval,
)
from .special import (
    aberration_angle,
    contracted_length,
    dilated_time,
    doppler_factor,
    lorentz_factor,
    observed_wavelength,
    trip_times,
    twin_ages,
)

SCHEMA = "relativity-playground/test-vectors@1"
DEFAULT_PATH = Path("test-vectors.json")

# Speeds as beta, from everyday to the slider's top labels.
BETAS: tuple[str, ...] = (
    "0",
    "1e-9",
    "1e-6",
    "0.001",
    "0.01",
    "0.05",
    "0.1",
    "0.2",
    "0.25",
    "0.3",
    "0.4",
    "0.5",
    "0.6",
    "0.7",
    "0.75",
    "0.8",
    "0.866",
    "0.9",
    "0.95",
    "0.98",
    "0.99",
    "0.995",
    "0.998",
    "0.999",
)
# Speeds as gap = 1 - beta, from the slider's top stops down to far beyond them.
GAPS: tuple[str, ...] = (
    "1",
    "0.5",
    "0.1",
    "0.01",
    "0.001",
    "1e-4",
    "1e-5",
    "1e-6",
    "5e-7",
    "1e-7",
    "1e-8",
    "1e-9",
    "1e-10",
    "1e-12",
)
# Distances in light-years (Moon to Andromeda) and in km (Moon, Mars at closest).
DISTANCES_LY: tuple[str, ...] = ("4.24", "1", "8.6", "26000", "2537000")
DISTANCES_KM: tuple[str, ...] = ("384400", "54600000", "149597870.7")
TRIP_GAPS: tuple[str, ...] = ("0.5", "0.1", "0.01", "1e-4", "1e-6")
# Low speeds included on purpose: the difference must stay exact there (no cancellation).
TRIP_BETAS: tuple[str, ...] = ("1e-9", "1e-7", "4.54e-7", "1e-5", "0.001", "0.5", "0.9", "0.99")
PROPER_TIMES: tuple[str, ...] = ("2.2e-6", "1", "86400")

# Curvature: bodies as (label, mass kg, radius m or None for a black hole).
_NEUTRON_MASS = 1.4 * SUN_MASS
BODIES: tuple[tuple[str, float, float | None], ...] = (
    ("earth", EARTH_MASS, EARTH_RADIUS),
    ("sun", SUN_MASS, SUN_RADIUS),
    ("neutron-star", _NEUTRON_MASS, 12e3),
    # Just outside Buchdahl's limit: the most compact static body the compress slider allows.
    ("near-buchdahl", SUN_MASS, 1.2 * schwarzschild_radius(SUN_MASS)),
)
MASSES: tuple[tuple[str, float], ...] = (
    ("earth", EARTH_MASS),
    ("sun", SUN_MASS),
    ("neutron-star", _NEUTRON_MASS),
    ("stellar-black-hole", 10 * SUN_MASS),
    ("sagittarius-a", 4.3e6 * SUN_MASS),
)
# r as a fraction of the body's radius: centre, inside, surface, outside.
R_FRACTIONS: tuple[str, ...] = ("0", "0.25", "0.5", "0.9", "0.999", "1", "1.001", "2", "10", "100")
# r as a multiple of r_s around a black hole (no slope at 1: it is infinite).
RS_MULTIPLES: tuple[str, ...] = ("1", "1.001", "1.5", "3", "10", "1000")
BENDING_B: tuple[tuple[str, float, float], ...] = (
    ("sun", SUN_MASS, SUN_RADIUS),
    ("sun", SUN_MASS, 2 * SUN_RADIUS),
    ("sun", SUN_MASS, ASTRONOMICAL_UNIT),
    ("earth", EARTH_MASS, EARTH_RADIUS),
)


def _speed(kind: str, value: str) -> dict[str, float]:
    return {kind: float(value)}


def _cases() -> Iterator[dict[str, Any]]:
    for b in BETAS:
        yield {
            "fn": "lorentz_factor",
            "input": _speed("beta", b),
            "expected": {"gamma": lorentz_factor(beta=float(b))},
        }
    for g in GAPS:
        yield {
            "fn": "lorentz_factor",
            "input": _speed("gap", g),
            "expected": {"gamma": lorentz_factor(gap=float(g))},
        }

    speeds = [("beta", b) for b in TRIP_BETAS] + [("gap", g) for g in TRIP_GAPS]
    distances = [("light_years", d, float(d) * LIGHT_YEAR) for d in DISTANCES_LY] + [
        ("km", d, float(d) * KILOMETER) for d in DISTANCES_KM
    ]
    for unit, d_text, d_m in distances:
        for kind, s in speeds:
            for round_trip in (False, True):
                t = trip_times(d_m, round_trip=round_trip, **_speed(kind, s))
                yield {
                    "fn": "trip_times",
                    "input": {
                        "distance_m": d_m,
                        "distance": {"value": float(d_text), "unit": unit},
                        kind: float(s),
                        "round_trip": round_trip,
                    },
                    "expected": {
                        "earth_s": t.earth,
                        "traveler_s": t.traveler,
                        "difference_s": t.difference,
                        "gamma": t.gamma,
                    },
                }

    for d_text in ("4.24", "8.6"):
        d_m = float(d_text) * LIGHT_YEAR
        for kind, s in speeds:
            for ages in ((20.0, 20.0), (8.0, 35.0)):
                a = twin_ages(
                    d_m, traveler_age=ages[0], stay_at_home_age=ages[1], **_speed(kind, s)
                )
                yield {
                    "fn": "twin_ages",
                    "input": {
                        "distance_m": d_m,
                        kind: float(s),
                        "traveler_age": ages[0],
                        "stay_at_home_age": ages[1],
                    },
                    "expected": {"traveler": a.traveler, "stay_at_home": a.stay_at_home},
                }

    for p in PROPER_TIMES:
        for kind, s in [("beta", "0.998"), ("beta", "0.5"), ("gap", "1e-6")]:
            yield {
                "fn": "dilated_time",
                "input": {"proper_time": float(p), **_speed(kind, s)},
                "expected": {"time": dilated_time(float(p), **_speed(kind, s))},
            }


def _curvature_cases() -> Iterator[dict[str, Any]]:
    for label, mass in MASSES:
        yield {
            "fn": "schwarzschild_radius",
            "input": {"body": label, "mass": mass},
            "expected": {"r_s": schwarzschild_radius(mass)},
        }
        yield {
            "fn": "buchdahl_radius",
            "input": {"body": label, "mass": mass},
            "expected": {"radius": buchdahl_radius(mass)},
        }

    def point(label: str, r: float, mass: float, radius: float | None) -> Iterator[dict[str, Any]]:
        body: dict[str, Any] = {"body": label, "r": r, "mass": mass}
        if radius is not None:
            body["radius"] = radius
        yield {
            "fn": "flamm_height",
            "input": body,
            "expected": {"z": flamm_height(r, mass=mass, radius=radius)},
        }
        slope = flamm_slope(r, mass=mass, radius=radius)
        if slope != float("inf"):  # JSON has no infinity
            yield {"fn": "flamm_slope", "input": body, "expected": {"slope": slope}}
        yield {
            "fn": "clock_rate",
            "input": body,
            "expected": {"rate": clock_rate(r, mass=mass, radius=radius)},
        }
        yield {
            "fn": "seconds_lost_per_year",
            "input": body,
            "expected": {"seconds": seconds_lost_per_year(r, mass=mass, radius=radius)},
        }

    for label, mass, radius in BODIES:
        assert radius is not None
        for f in R_FRACTIONS:
            yield from point(label, float(f) * radius, mass, radius)
        yield {
            "fn": "escape_speed",
            "input": {"body": label, "r": radius, "mass": mass},
            "expected": {"speed": escape_speed(radius, mass=mass)},
        }
    hole = 10 * SUN_MASS
    for x in RS_MULTIPLES:
        r = float(x) * schwarzschild_radius(hole)
        yield from point("stellar-black-hole", r, hole, None)
        yield {
            "fn": "escape_speed",
            "input": {"body": "stellar-black-hole", "r": r, "mass": hole},
            "expected": {"speed": escape_speed(r, mass=hole)},
        }
    for label, mass, b in BENDING_B:
        yield {
            "fn": "light_bending",
            "input": {"body": label, "b": b, "mass": mass},
            "expected": {"angle": light_bending(b, mass=mass)},
        }


# Gravity: orbits around Earth (ISS ~420 km up, GPS) and around a stellar black hole.
ORBITS: tuple[tuple[str, float, float], ...] = (
    ("iss", EARTH_MASS, EARTH_RADIUS + 420e3),
    ("gps", EARTH_MASS, GPS_ORBIT_RADIUS),
    ("moon", EARTH_MASS, 384_400e3),
)
ORBIT_RS_MULTIPLES: tuple[str, ...] = ("1.5001", "2", "3", "6", "100", "1e6")
# (rate_a, rate_b) pairs: equal, Everest vs sea level size, GPS size, black hole edge vs far.
DRIFT_PAIRS: tuple[tuple[str, str], ...] = (
    ("1", "1"),
    ("0.9999999993", "0.9999999993013"),
    ("0.99999999983", "0.9999999993"),
    ("0.0995", "1"),
)


def _gravity_cases() -> Iterator[dict[str, Any]]:
    for label, mass, r in ORBITS:
        v = circular_orbit_speed(r, mass=mass)
        yield {
            "fn": "circular_orbit_speed",
            "input": {"body": label, "r": r, "mass": mass},
            "expected": {"speed": v},
        }
        yield {
            "fn": "orbit_clock_rate",
            "input": {"body": label, "r": r, "mass": mass},
            "expected": {"rate": orbit_clock_rate(r, mass=mass)},
        }
        for speed in (0.0, v):
            w = weak_field_terms(r, speed, mass=mass)
            yield {
                "fn": "weak_field_terms",
                "input": {"body": label, "r": r, "v": speed, "mass": mass},
                "expected": {"gravity": w.gravity, "speed": w.speed, "total": w.total},
            }
    w = weak_field_terms(EARTH_RADIUS, 0.0, mass=EARTH_MASS)
    yield {
        "fn": "weak_field_terms",
        "input": {"body": "sea-level", "r": EARTH_RADIUS, "v": 0.0, "mass": EARTH_MASS},
        "expected": {"gravity": w.gravity, "speed": w.speed, "total": w.total},
    }
    hole = 10 * SUN_MASS
    for x in ORBIT_RS_MULTIPLES:
        r = float(x) * schwarzschild_radius(hole)
        yield {
            "fn": "orbit_clock_rate",
            "input": {"body": "stellar-black-hole", "r": r, "mass": hole},
            "expected": {"rate": orbit_clock_rate(r, mass=hole)},
        }
    for a, b in DRIFT_PAIRS:
        yield {
            "fn": "drift_per_day",
            "input": {"rate_a": float(a), "rate_b": float(b)},
            "expected": {"seconds": drift_per_day(float(a), float(b))},
        }
    d = gps_drift()
    yield {
        "fn": "gps_drift",
        "input": {},
        "expected": {
            "gravity_us": d.gravity,
            "speed_us": d.speed,
            "net_us": d.net,
            "position_error_m": d.position_error,
        },
    }


# Visual effects: speeds from the slider's range and beyond, angles from ahead to behind.
EFFECT_SPEEDS: tuple[tuple[str, str], ...] = (
    ("beta", "0"),
    ("beta", "0.1"),
    ("beta", "0.5"),
    ("beta", "0.9"),
    ("beta", "0.99"),
    ("gap", "0.001"),
    ("gap", "1e-6"),
    ("gap", "1e-9"),
    ("gap", "1e-12"),
)
# Angles in radians as decimal literals: 0, ~10, 30, 60, 90, 120, 150 degrees and pi.
EFFECT_ANGLES: tuple[str, ...] = (
    "0",
    "0.17453292519943295",
    "0.5235987755982988",
    "1.0471975511965976",
    "1.5707963267948966",
    "2.0943951023931953",
    "2.6179938779914944",
    "3.141592653589793",
)
LENGTHS_LY: tuple[str, ...] = ("4.24", "1", "26000")
# Peak wavelengths in nm: Sun-like, a hot blue star, a cool red star.
WAVELENGTHS_NM: tuple[str, ...] = ("500", "290", "950")


def _effects_cases() -> Iterator[dict[str, Any]]:
    for kind, s in EFFECT_SPEEDS:
        for length in LENGTHS_LY:
            yield {
                "fn": "contracted_length",
                "input": {"length": float(length), **_speed(kind, s)},
                "expected": {"length": contracted_length(float(length), **_speed(kind, s))},
            }
        for a in EFFECT_ANGLES:
            theta = float(a)
            yield {
                "fn": "doppler_factor",
                "input": {"theta": theta, **_speed(kind, s)},
                "expected": {"factor": doppler_factor(theta, **_speed(kind, s))},
            }
            yield {
                "fn": "aberration_angle",
                "input": {"theta": theta, **_speed(kind, s)},
                "expected": {"theta": aberration_angle(theta, **_speed(kind, s))},
            }
        for w in WAVELENGTHS_NM:
            for a in ("0", "1.5707963267948966", "3.141592653589793"):
                yield {
                    "fn": "observed_wavelength",
                    "input": {"wavelength": float(w), "theta": float(a), **_speed(kind, s)},
                    "expected": {
                        "wavelength": observed_wavelength(float(w), float(a), **_speed(kind, s))
                    },
                }


ADDENDS = ("-1", "-0.9", "-0.5", "0", "1e-7", "0.1", "0.5", "0.8", "0.99", "0.999999", "1")
FRAME_SPEEDS = ("-0.6", "0", "1e-7", "0.1", "0.5", "0.8", "0.99", "0.999999")
CLOCK_SPEEDS = (("beta", "0"), ("beta", "0.3"), ("beta", "0.6"), ("beta", "0.99"), ("gap", "1e-6"))
MIRROR_DISTANCES_M = ("0.15", "1", "1000")
EVENTS = (("0", "0"), ("200", "0"), ("-200", "0"), ("100", "1e-6"), ("1000", "1e-6"), ("-3e8", "2"))
TRAIN_LENGTHS_M = ("0", "400", "1e6")


def _kinematics_cases() -> Iterator[dict[str, Any]]:
    kmh = 1000.0 / 3600.0
    pairs = [(float(u), float(v)) for u in ADDENDS for v in FRAME_SPEEDS if abs(float(v)) < 1]
    # The spec's low-speed case: a ball at 100 km/h on a train at 300 km/h.
    pairs.append((100.0 * kmh / SPEED_OF_LIGHT, 300.0 * kmh / SPEED_OF_LIGHT))
    for u, v in pairs:
        yield {
            "fn": "add_velocities",
            "input": {"u": u, "v": v},
            "expected": {"w": add_velocities(u, v), "shortfall": newton_shortfall(u, v)},
        }
    for kind, s in CLOCK_SPEEDS:
        for d in MIRROR_DISTANCES_M:
            clock = light_clock(float(d), **_speed(kind, s))
            yield {
                "fn": "light_clock",
                "input": {"mirror_distance": float(d), **_speed(kind, s)},
                "expected": {
                    "proper_tick": clock.proper_tick,
                    "observed_tick": clock.observed_tick,
                    "gamma": clock.gamma,
                    "rest_leg": clock.rest_leg,
                    "travel_leg": clock.travel_leg,
                    "path": clock.path,
                },
            }
    for kind, s in EFFECT_SPEEDS:
        for x, t in EVENTS:
            xp, tp = lorentz_event(float(x), float(t), **_speed(kind, s))
            yield {
                "fn": "lorentz_event",
                "input": {"x": float(x), "t": float(t), **_speed(kind, s)},
                "expected": {"x": xp, "t": tp},
            }
        for length in TRAIN_LENGTHS_M:
            yield {
                "fn": "simultaneity_offset",
                "input": {"proper_length": float(length), **_speed(kind, s)},
                "expected": {"dt": simultaneity_offset(float(length), **_speed(kind, s))},
            }
        for a in EFFECT_ANGLES:
            yield {
                "fn": "beaming",
                "input": {"theta": float(a), **_speed(kind, s)},
                "expected": {"boost": beaming(float(a), **_speed(kind, s))},
            }
    for x, t in EVENTS:
        yield {
            "fn": "spacetime_interval",
            "input": {"dx": float(x), "dt": float(t)},
            "expected": {"interval": spacetime_interval(float(x), float(t))},
        }
    for width in (0.0, 3.0, 1e3, LIGHT_YEAR):
        for acceleration in (0.0, 1.62, STANDARD_GRAVITY, 1e12, 1e18):
            yield {
                "fn": "elevator_light_drop",
                "input": {"width": width, "acceleration": acceleration},
                "expected": {"drop": elevator_light_drop(width, acceleration)},
            }
    for width, acceleration in ((1e160, 1e10), (1e200, 1e200)):
        yield {
            "fn": "elevator_light_drop",
            "input": {"width": width, "acceleration": acceleration},
            "expected": {"drop": elevator_light_drop(width, acceleration)},
        }


def build() -> dict[str, Any]:
    """Return the full vector document."""
    all_cases = [
        *_cases(),
        *_curvature_cases(),
        *_gravity_cases(),
        *_effects_cases(),
        *_kinematics_cases(),
    ]
    cases = [{"id": i, **c} for i, c in enumerate(all_cases, start=1)]
    return {
        "schema": SCHEMA,
        "library_version": __version__,
        "units": {
            "time": "s",
            "distance": "m",
            "age": "julian_year",
            "mass": "kg",
            "speed": "m/s",
            "angle": "rad",
        },
        "tolerance": {"relative": 1e-9},
        "cases": cases,
    }


def render() -> str:
    """Serialise the vector document deterministically."""
    return json.dumps(build(), indent=1, ensure_ascii=False) + "\n"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python -m relativity_playground.vectors")
    parser.add_argument("--out", type=Path, default=DEFAULT_PATH, help="output file")
    parser.add_argument(
        "--check", action="store_true", help="exit 1 if the file differs from a fresh build"
    )
    args = parser.parse_args(argv)
    text = render()
    out: Path = args.out
    if args.check:
        if not out.exists():
            print(f"{out}: missing — run without --check to generate it", file=sys.stderr)
            return 1
        if out.read_text(encoding="utf-8") != text:
            print(f"{out}: stale — regenerate it and commit the result", file=sys.stderr)
            return 1
        print(f"{out}: up to date ({len(build()['cases'])} cases)")
        return 0
    out.write_text(text, encoding="utf-8")
    print(f"wrote {out} ({len(build()['cases'])} cases)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
