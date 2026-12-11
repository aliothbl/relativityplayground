"""Reference cases from the product spec (special-relativity rows) and textbook values."""

import math

import pytest

from relativity_playground import constants as k
from relativity_playground import dilated_time, lorentz_factor, trip_times, twin_ages

PROXIMA_M = k.light_years_to_meters(4.24)


def years(seconds: float) -> float:
    return k.seconds_to_years(seconds)


def test_lorentz_factor_at_99_percent() -> None:
    assert lorentz_factor(beta=0.99) == pytest.approx(7.0888120500833, rel=1e-12)
    assert round(lorentz_factor(beta=0.99), 3) == 7.089


def test_lorentz_factor_at_rest_is_one() -> None:
    assert lorentz_factor(beta=0.0) == 1.0
    assert lorentz_factor(gap=1.0) == 1.0


def test_lorentz_factor_beta_and_gap_agree() -> None:
    assert lorentz_factor(beta=0.5) == lorentz_factor(gap=0.5) == pytest.approx(2 / math.sqrt(3))


def test_proxima_one_way_at_half_light_speed() -> None:
    t = trip_times(PROXIMA_M, beta=0.5)
    assert years(t.earth) == pytest.approx(8.48, rel=1e-12)
    assert round(years(t.traveler), 2) == 7.34
    assert years(t.traveler) == pytest.approx(8.48 * math.sqrt(0.75), rel=1e-12)


def test_proxima_one_way_at_99_percent() -> None:
    t = trip_times(PROXIMA_M, beta=0.99)
    assert round(years(t.earth), 2) == 4.28
    assert round(years(t.traveler), 2) == 0.60
    assert t.difference == pytest.approx(t.earth - t.traveler)
    assert t.gamma == pytest.approx(lorentz_factor(beta=0.99))


def test_round_trip_doubles_both_clocks() -> None:
    one = trip_times(PROXIMA_M, beta=0.9)
    two = trip_times(PROXIMA_M, beta=0.9, round_trip=True)
    assert two.earth == pytest.approx(2 * one.earth)
    assert two.traveler == pytest.approx(2 * one.traveler)


def test_cosmic_ray_muon() -> None:
    gamma = lorentz_factor(beta=0.998)
    assert round(gamma, 1) == 15.8
    lifetime = dilated_time(2.2e-6, beta=0.998)
    assert lifetime == pytest.approx(34.8e-6, rel=2e-3)  # "about 35 µs"


def test_twin_paradox_proxima_at_99_percent() -> None:
    ages = twin_ages(PROXIMA_M, beta=0.99)
    assert ages.stay_at_home == pytest.approx(20 + 2 * 4.24 / 0.99, rel=1e-12)
    assert round(ages.traveler, 1) == 21.2
    assert ages.traveler < ages.stay_at_home


def test_light_year_is_iau_exact() -> None:
    assert k.LIGHT_YEAR == 9_460_730_472_580_800.0


@pytest.mark.parametrize(
    ("kwargs", "message"),
    [
        ({}, "exactly one"),
        ({"beta": 0.5, "gap": 0.5}, "exactly one"),
        ({"beta": 1.0}, "beta must"),
        ({"beta": -0.1}, "beta must"),
        ({"beta": math.nan}, "beta must"),
        ({"gap": 0.0}, "gap must"),
        ({"gap": 1.5}, "gap must"),
    ],
)
def test_invalid_speeds_are_rejected(kwargs: dict[str, float], message: str) -> None:
    with pytest.raises(ValueError, match=message):
        lorentz_factor(**kwargs)


def test_trip_needs_a_nonzero_speed_and_valid_distance() -> None:
    with pytest.raises(ValueError, match="above zero"):
        trip_times(PROXIMA_M, beta=0.0)
    with pytest.raises(ValueError, match="distance"):
        trip_times(-1.0, beta=0.5)
    with pytest.raises(ValueError, match="traveler_age"):
        twin_ages(PROXIMA_M, beta=0.5, traveler_age=-1.0)
