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
    assert {c["fn"] for c in cases} == {"lorentz_factor", "trip_times", "twin_ages", "dilated_time"}


def test_check_mode_detects_stale_file(tmp_path: Path) -> None:
    out = tmp_path / "v.json"
    assert vectors.main(["--out", str(out), "--check"]) == 1
    assert vectors.main(["--out", str(out)]) == 0
    assert vectors.main(["--out", str(out), "--check"]) == 0
    out.write_text("{}", encoding="utf-8")
    assert vectors.main(["--out", str(out), "--check"]) == 1
