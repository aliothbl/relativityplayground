"""Precision near light speed, cross-checked against 50-digit mpmath and Astropy."""

import math

import mpmath
import pytest

from relativity_playground import constants as k
from relativity_playground import lorentz_factor, trip_times

mpmath.mp.dps = 50


def exact_gamma(gap_text: str) -> float:
    gap = mpmath.mpf(gap_text)
    beta = 1 - gap
    return float(1 / mpmath.sqrt(1 - beta**2))


@pytest.mark.parametrize("gap_text", ["1e-6", "1e-9", "1e-12", "5e-7", "1e-4"])
def test_near_c_gamma_matches_mpmath(gap_text: str) -> None:
    assert lorentz_factor(gap=float(gap_text)) == pytest.approx(exact_gamma(gap_text), rel=1e-12)


def test_near_c_gap_beats_naive_formula() -> None:
    gap = 1e-9
    beta = 1.0 - gap
    naive = 1.0 / math.sqrt(1.0 - beta * beta)
    exact = exact_gamma("1e-9")
    assert abs(lorentz_factor(gap=gap) - exact) / exact < 1e-12
    assert abs(naive - exact) / exact > 1e-9  # the trap P-7 avoids


def test_near_c_slider_top_stop() -> None:
    # 99.9999% of c, the slider's maximum.
    assert lorentz_factor(gap=1e-6) == pytest.approx(exact_gamma("1e-6"), rel=1e-12)
    assert round(lorentz_factor(gap=1e-6), 1) == 707.1


def test_near_c_trip_times_match_mpmath() -> None:
    d = mpmath.mpf(k.LIGHT_YEAR) * mpmath.mpf("4.24")
    gap = mpmath.mpf("1e-9")
    earth = d / ((1 - gap) * mpmath.mpf(k.SPEED_OF_LIGHT))
    traveler = earth * mpmath.sqrt(gap * (2 - gap))
    t = trip_times(float(d), gap=1e-9)
    assert t.earth == pytest.approx(float(earth), rel=1e-12)
    assert t.traveler == pytest.approx(float(traveler), rel=1e-12)


def test_constants_match_astropy() -> None:
    from astropy import constants as ac
    from astropy import units as u

    assert ac.c.to_value(u.m / u.s) == k.SPEED_OF_LIGHT
    assert (1 * u.lyr).to_value(u.m) == pytest.approx(k.LIGHT_YEAR, rel=1e-15)
    assert (1 * u.yr).to_value(u.s) == k.JULIAN_YEAR
    assert (1 * u.au).to_value(u.m) == k.ASTRONOMICAL_UNIT


# --- Low speed: Earth - traveler difference without cancellation.

LOW_TO_HIGH_BETAS = ["1e-9", "1e-8", "1e-7", "4.54e-7", "1e-6", "1e-5", "1e-4", "1e-3", "0.01"]
LOW_TO_HIGH_BETAS += ["0.1", "0.5", "0.9", "0.99", "0.999"]


def exact_difference(distance_m: float, beta: mpmath.mpf) -> mpmath.mpf:
    earth = mpmath.mpf(distance_m) / (beta * mpmath.mpf(k.SPEED_OF_LIGHT))
    return earth * (1 - mpmath.sqrt(1 - beta**2))


@pytest.mark.parametrize("beta_text", LOW_TO_HIGH_BETAS)
def test_difference_matches_mpmath_for_beta(beta_text: str) -> None:
    d = k.light_years_to_meters(4.24)
    exact = exact_difference(d, mpmath.mpf(float(beta_text)))
    t = trip_times(d, beta=float(beta_text))
    assert abs(t.difference - float(exact)) / float(exact) < 1e-12


@pytest.mark.parametrize("gap_text", ["0.5", "0.1", "0.01", "1e-4", "1e-6", "1e-9"])
def test_difference_matches_mpmath_for_gap(gap_text: str) -> None:
    d = k.light_years_to_meters(4.24)
    exact = exact_difference(d, 1 - mpmath.mpf(float(gap_text)))
    t = trip_times(d, gap=float(gap_text))
    assert abs(t.difference - float(exact)) / float(exact) < 1e-12


def test_difference_beats_the_naive_subtraction_at_car_speed() -> None:
    d = k.kilometers_to_meters(384_400)  # to the Moon at 490 km/h
    beta = 490 / 3.6 / k.SPEED_OF_LIGHT
    t = trip_times(d, beta=beta)
    exact = float(exact_difference(d, mpmath.mpf(beta)))
    assert abs(t.difference - exact) / exact < 1e-12
    assert abs((t.earth - t.traveler) - exact) / exact > 1e-4  # the old formula's 0.15% error


def test_small_beta_is_kept_exact() -> None:
    # 1 - (1 - beta) would lose about 7 digits at beta = 1e-9.
    d = k.light_years_to_meters(1)
    t = trip_times(d, beta=1e-9)
    assert t.earth == pytest.approx(
        float(mpmath.mpf(d) / (mpmath.mpf(1e-9) * k.SPEED_OF_LIGHT)), rel=1e-15
    )
