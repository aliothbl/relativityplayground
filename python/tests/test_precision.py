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
