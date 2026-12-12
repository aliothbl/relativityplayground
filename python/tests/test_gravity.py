"""Gravity: reference cases (product spec § Phase 2), high-precision cross-checks, invariants."""

import math

import mpmath
import pytest
from hypothesis import given
from hypothesis import strategies as st

from relativity_playground import (
    GPS_ORBIT_RADIUS,
    circular_orbit_speed,
    clock_rate,
    drift_per_day,
    gps_drift,
    orbit_clock_rate,
    schwarzschild_radius,
    weak_field_terms,
)
from relativity_playground import constants as k

mpmath.mp.dps = 50
HOLE = 10 * k.SUN_MASS
R_S = schwarzschild_radius(HOLE)
ISS_RADIUS = k.EARTH_RADIUS + 420e3


# --- Reference cases ---


def test_gps_textbook_decomposition_within_1_us_per_day() -> None:
    d = gps_drift()
    assert d.gravity == pytest.approx(45.7, abs=1.0)
    assert d.speed == pytest.approx(-7.2, abs=1.0)
    assert d.net == pytest.approx(38.5, abs=1.0)
    # Tighter: what this model gives (equatorial Earth radius, no rotation).
    assert round(d.gravity, 1) == 45.7
    assert round(d.speed, 1) == -7.2
    assert round(d.net, 1) == 38.4


def test_gps_parts_sum_to_net_and_position_error_is_about_11_5_km() -> None:
    d = gps_drift()
    assert d.gravity + d.speed == pytest.approx(d.net, rel=1e-15)
    assert d.position_error == pytest.approx(d.net * 1e-6 * k.SPEED_OF_LIGHT, rel=1e-12)
    assert round(d.position_error / 1e3, 1) == 11.5


def test_gps_matches_mpmath() -> None:
    gm = mpmath.mpf(k.EARTH_GM)
    c2 = mpmath.mpf(k.SPEED_OF_LIGHT) ** 2
    big_r, r = mpmath.mpf(k.EARTH_RADIUS), mpmath.mpf(GPS_ORBIT_RADIUS)
    day_us = mpmath.mpf(k.SECONDS_PER_DAY) * 10**6
    gravity = gm / c2 * (1 / big_r - 1 / r) * day_us
    speed = -gm / r / (2 * c2) * day_us
    d = gps_drift()
    assert d.gravity == pytest.approx(float(gravity), rel=1e-14)
    assert d.speed == pytest.approx(float(speed), rel=1e-14)
    assert d.net == pytest.approx(float(gravity + speed), rel=1e-14)


def test_horizon_edge_clock_rate_is_0_0995() -> None:
    assert f"{clock_rate(1.01 * R_S, mass=HOLE):.3g}" == "0.0995"


def test_orbit_speeds_iss_and_gps() -> None:
    assert round(circular_orbit_speed(ISS_RADIUS, mass=k.EARTH_MASS) / 1e3, 2) == 7.66
    assert round(circular_orbit_speed(GPS_ORBIT_RADIUS, mass=k.EARTH_MASS) / 1e3, 2) == 3.87


def test_iss_speed_wins_gps_gravity_wins_against_sea_level() -> None:
    ground = weak_field_terms(k.EARTH_RADIUS, 0.0, mass=k.EARTH_MASS)
    for r, faster in ((ISS_RADIUS, False), (GPS_ORBIT_RADIUS, True)):
        v = circular_orbit_speed(r, mass=k.EARTH_MASS)
        orbit = weak_field_terms(r, v, mass=k.EARTH_MASS)
        assert (orbit.total > ground.total) is faster


def test_orbit_clock_rate_matches_mpmath_and_weak_field() -> None:
    for r in (1.6 * R_S, 3 * R_S, 100 * R_S):
        exact = mpmath.sqrt(1 - mpmath.mpf(1.5) * mpmath.mpf(R_S) / mpmath.mpf(r))
        assert orbit_clock_rate(r, mass=HOLE) == pytest.approx(float(exact), rel=1e-14)
    # Far out, the exact orbit rate agrees with the weak-field sum to second order.
    r = GPS_ORBIT_RADIUS
    v = circular_orbit_speed(r, mass=k.EARTH_MASS)
    shift = orbit_clock_rate(r, mass=k.EARTH_MASS) - 1
    assert shift == pytest.approx(weak_field_terms(r, v, mass=k.EARTH_MASS).total, rel=1e-6)


def test_drift_per_day_signs_and_units() -> None:
    assert drift_per_day(1.0, 1.0) == 0.0
    assert drift_per_day(1.0, 1 - 1e-9) == pytest.approx(86400e-9, rel=1e-6)
    assert drift_per_day(1 - 1e-9, 1.0) < 0


# --- Errors ---


@pytest.mark.parametrize("r", [R_S, 1.2 * R_S, 1.5 * R_S])
def test_no_circular_orbit_inside_the_photon_sphere(r: float) -> None:
    with pytest.raises(ValueError, match="photon sphere"):
        orbit_clock_rate(r, mass=HOLE)


@pytest.mark.parametrize("r", [0.0, -1.0, math.inf, math.nan, 0.5 * R_S])
def test_bad_radius_rejected(r: float) -> None:
    with pytest.raises(ValueError):
        circular_orbit_speed(r, mass=HOLE)
    with pytest.raises(ValueError):
        weak_field_terms(r, 0.0, mass=HOLE)


@pytest.mark.parametrize("v", [-1.0, k.SPEED_OF_LIGHT, math.inf, math.nan])
def test_bad_speed_rejected(v: float) -> None:
    with pytest.raises(ValueError):
        weak_field_terms(k.EARTH_RADIUS, v, mass=k.EARTH_MASS)


@pytest.mark.parametrize("rate", [0.0, -0.5, 1.5, math.nan])
def test_bad_rate_rejected(rate: float) -> None:
    with pytest.raises(ValueError):
        drift_per_day(rate, 1.0)


# --- Properties ---

multiples = st.floats(min_value=1.5001, max_value=1e9, allow_nan=False, allow_infinity=False)


@given(multiples, multiples)
def test_orbit_rate_in_unit_interval_and_monotonic(a: float, b: float) -> None:
    lo, hi = sorted((a, b))
    r_lo, r_hi = lo * R_S, hi * R_S
    rate_lo, rate_hi = orbit_clock_rate(r_lo, mass=HOLE), orbit_clock_rate(r_hi, mass=HOLE)
    assert 0.0 < rate_lo <= rate_hi <= 1.0


@given(multiples)
def test_orbiting_clock_is_slower_than_a_static_one_at_the_same_r(m: float) -> None:
    r = m * R_S
    assert orbit_clock_rate(r, mass=HOLE) <= clock_rate(r, mass=HOLE)


@given(
    st.floats(min_value=1.0, max_value=1e12),
    st.floats(min_value=0.0, max_value=0.999 * k.SPEED_OF_LIGHT),
)
def test_weak_field_terms_are_negative_and_sum(m: float, v: float) -> None:
    w = weak_field_terms(m * R_S, v, mass=HOLE)
    assert w.gravity < 0 and w.speed <= 0
    assert w.total == w.gravity + w.speed
