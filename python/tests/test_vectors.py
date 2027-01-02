"""The committed test-vectors.json is current and well-formed."""

import json
from pathlib import Path

from relativity_playground import vectors

VECTORS = Path(__file__).resolve().parents[1] / "test-vectors.json"


def test_committed_vectors_are_current() -> None:
    assert VECTORS.read_text(encoding="utf-8") == vectors.render()


def test_vectors_have_enough_unique_cases() -> None:
    doc = json.loads(VECTORS.read_text(encoding="utf-8"))
    cases = doc["cases"]
    assert doc["schema"] == vectors.SCHEMA
    assert len(cases) >= 200
    assert [c["id"] for c in cases] == list(range(1, len(cases) + 1))
    special = {"lorentz_factor", "trip_times", "twin_ages", "dilated_time"}
    curvature = {
        "schwarzschild_radius",
        "buchdahl_radius",
        "flamm_height",
        "flamm_slope",
        "clock_rate",
        "seconds_lost_per_year",
        "escape_speed",
        "light_bending",
    }
    gravity = {
        "circular_orbit_speed",
        "orbit_clock_rate",
        "weak_field_terms",
        "drift_per_day",
        "gps_drift",
    }
    effects = {"contracted_length", "doppler_factor", "observed_wavelength", "aberration_angle"}
    kinematics = {
        "add_velocities",
        "light_clock",
        "lorentz_event",
        "simultaneity_offset",
        "beaming",
        "elevator_light_drop",
        "spacetime_interval",
    }
    assert {c["fn"] for c in cases} == special | curvature | gravity | effects | kinematics
    # The source spec's reference bodies are all present (docs/spacetime-fabric-spec.md).
    bodies = {c["input"].get("body") for c in cases}
    assert {"earth", "sun", "neutron-star", "stellar-black-hole"} <= bodies
    assert {"iss", "gps", "sea-level"} <= bodies


def test_check_mode_detects_stale_file(tmp_path: Path) -> None:
    out = tmp_path / "v.json"
    assert vectors.main(["--out", str(out), "--check"]) == 1
    assert vectors.main(["--out", str(out)]) == 0
    assert vectors.main(["--out", str(out), "--check"]) == 0
    out.write_text("{}", encoding="utf-8")
    assert vectors.main(["--out", str(out), "--check"]) == 1
