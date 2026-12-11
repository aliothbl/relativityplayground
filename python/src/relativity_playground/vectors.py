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
from .constants import KILOMETER, LIGHT_YEAR
from .special import dilated_time, lorentz_factor, trip_times, twin_ages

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


def build() -> dict[str, Any]:
    """Return the full vector document."""
    cases = [{"id": i, **c} for i, c in enumerate(_cases(), start=1)]
    return {
        "schema": SCHEMA,
        "library_version": __version__,
        "units": {"time": "s", "distance": "m", "age": "julian_year"},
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
