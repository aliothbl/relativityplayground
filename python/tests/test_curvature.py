"""Curvature: the source spec's reference cases, high-precision cross-checks, invariants."""

import math

import mpmath
import pytest
from astropy import constants as ac
from hypothesis import given
from hypothesis import strategies as st

from relativity_playground import (
    buchdahl_radius,
    clock_rate,
    escape_speed,
    flamm_height,
    flamm_slope,
    light_bending,
    schwarzschild_radius,
    seconds_lost_per_year,
)
from relativity_playground import constants as k

mpmath.mp.dps = 50
ARCSEC = math.pi / (180 * 3600)
EARTH = {"mass": k.EARTH_MASS, "radius": k.EARTH_RADIUS}
SUN = {"mass": k.SUN_MASS, "radius": k.SUN_RADIUS}
NEUTRON = {"mass": 1.4 * k.SUN_MASS, "radius": 12e3}


# --- Reference cases (docs/spacetime-fabric-spec.md § Physics) ---


def test_earth_schwarzschild_radius_is_about_8_87_mm() -> None:
    assert round(schwarzschild_radius(k.EARTH_MASS) * 1e3, 2) == 8.87


def test_sun_schwarzschild_radius_is_about_2_95_km() -> None:
    assert round(schwarzschild_radius(k.SUN_MASS) / 1e3, 2) == 2.95


def test_earth_surface_clock_is_about_0_022_s_slower_per_year() -> None:
    assert round(seconds_lost_per_year(k.EARTH_RADIUS, **EARTH), 3) == 0.022


def test_sun_surface_clock_is_about_67_s_slower_per_year() -> None:
    assert round(seconds_lost_per_year(k.SUN_RADIUS, **SUN)) == 67


def test_neutron_star_surface_clock_rate_is_about_0_81() -> None:
    assert round(clock_rate(12e3, **NEUTRON), 2) == 0.81


def test_light_grazing_the_sun_bends_about_1_75_arcseconds() -> None:
    assert round(light_bending(k.SUN_RADIUS, mass=k.SUN_MASS) / ARCSEC, 2) == 1.75


@pytest.mark.parametrize("body", [EARTH, SUN, NEUTRON], ids=["earth", "sun", "neutron-star"])
def test_shape_and_clock_continuity_at_the_surface(body: dict[str, float]) -> None:
    r = body["radius"]
    inside = math.nextafter(r, 0.0)
    assert flamm_height(inside, **body) == pytest.approx(flamm_height(r, **body), rel=1e-12)
    assert flamm_slope(inside, **body) == pytest.approx(flamm_slope(r, **body), rel=1e-9)
    assert clock_rate(inside, **body) == pytest.approx(clock_rate(r, **body), rel=1e-15)


# --- Constants and cross-checks ---


def test_constants_agree_with_astropy() -> None:
    assert pytest.approx(ac.G.si.value, rel=1e-15) == k.GRAVITATIONAL_CONSTANT
    assert pytest.approx(ac.GM_sun.si.value, rel=1e-15) == k.SUN_GM
    assert pytest.approx(ac.GM_earth.si.value, rel=1e-15) == k.EARTH_GM
    assert pytest.approx(ac.R_sun.si.value, rel=1e-15) == k.SUN_RADIUS
    assert pytest.approx(ac.R_earth.si.value, rel=1e-15) == k.EARTH_RADIUS
    assert pytest.approx(ac.M_sun.si.value, rel=1e-12) == k.SUN_MASS


def test_buchdahl_radius_is_nine_eighths_of_r_s() -> None:
    assert buchdahl_radius(k.SUN_MASS) == pytest.approx(1.125 * schwarzschild_radius(k.SUN_MASS))


def _mp_body(body: dict[str, float]) -> tuple[mpmath.mpf, mpmath.mpf]:
    m = mpmath.mpf(body["mass"])
    r_s = 2 * mpmath.mpf(k.GRAVITATIONAL_CONSTANT) * m / mpmath.mpf(k.SPEED_OF_LIGHT) ** 2
    return r_s, mpmath.mpf(body["radius"])


def _mp_height(r: float, body: dict[str, float]) -> mpmath.mpf:
    r_s, big_r = _mp_body(body)
    x = mpmath.mpf(r)
    if x >= big_r:
        return 2 * mpmath.sqrt(r_s * (x - r_s))
    a2 = big_r**3 / r_s
    c = 2 * mpmath.sqrt(r_s * (big_r - r_s)) + mpmath.sqrt(a2 - big_r**2)
    return c - mpmath.sqrt(a2 - x**2)


def _mp_rate(r: float, body: dict[str, float]) -> mpmath.mpf:
    r_s, big_r = _mp_body(body)
    x = mpmath.mpf(r)
    if x >= big_r:
        return mpmath.sqrt(1 - r_s / x)
    return (
        mpmath.mpf(3) / 2 * mpmath.sqrt(1 - r_s / big_r)
        - mpmath.sqrt(1 - r_s * x**2 / big_r**3) / 2
    )


FRACTIONS = [0.0, 0.1, 0.5, 0.9, 0.999, 1.0, 1.001, 2.0, 10.0, 1000.0]


@pytest.mark.parametrize("body", [EARTH, SUN, NEUTRON], ids=["earth", "sun", "neutron-star"])
@pytest.mark.parametrize("fraction", FRACTIONS)
def test_curvature_matches_mpmath(body: dict[str, float], fraction: float) -> None:
    r = fraction * body["radius"]
    assert flamm_height(r, **body) == pytest.approx(float(_mp_height(r, body)), rel=1e-12)
    rate = _mp_rate(r, body)
    assert clock_rate(r, **body) == pytest.approx(float(rate), rel=1e-15)
    lost = float((1 - rate) * k.JULIAN_YEAR)
    assert seconds_lost_per_year(r, **body) == pytest.approx(lost, rel=1e-12)


def test_naive_inside_height_would_cancel_but_ours_does_not() -> None:
    # Earth: C ~ 1.7e11 m while the answer is ~360 m; C - sqrt(a^2 - r^2) in floats loses ~9 digits.
    exact = float(_mp_height(0.0, EARTH))
    assert flamm_height(0.0, **EARTH) == pytest.approx(exact, rel=1e-12)


@pytest.mark.parametrize("multiple", [1.0, 1.001, 1.5, 3.0, 10.0, 1e6])
def test_black_hole_exterior_matches_mpmath(multiple: float) -> None:
    mass = 10 * k.SUN_MASS
    r_s = schwarzschild_radius(mass)
    r = multiple * r_s
    mp_rs = mpmath.mpf(r_s)  # same r_s as the float one, so r = r_s is exactly the horizon
    mp_r = mpmath.mpf(r)
    assert flamm_height(r, mass=mass) == pytest.approx(
        float(2 * mpmath.sqrt(mp_rs * (mp_r - mp_rs))), rel=1e-9, abs=1e-12
    )
    assert clock_rate(r, mass=mass) == pytest.approx(
        float(mpmath.sqrt(1 - mp_rs / mp_r)), rel=1e-9, abs=1e-12
    )
    assert escape_speed(r, mass=mass) == pytest.approx(
        float(k.SPEED_OF_LIGHT * mpmath.sqrt(mp_rs / mp_r)), rel=1e-14
    )


def test_black_hole_horizon() -> None:
    mass = 10 * k.SUN_MASS
    r_s = schwarzschild_radius(mass)
    assert clock_rate(r_s, mass=mass) == 0.0
    assert flamm_height(r_s, mass=mass) == 0.0
    assert flamm_slope(r_s, mass=mass) == math.inf
    assert escape_speed(r_s, mass=mass) == pytest.approx(k.SPEED_OF_LIGHT, rel=1e-15)


def test_earth_escape_speed_is_about_11_2_km_s() -> None:
    assert round(escape_speed(k.EARTH_RADIUS, mass=k.EARTH_MASS) / 1e3, 1) == 11.2


# --- Validation ---


@pytest.mark.parametrize("bad", [0.0, -1.0, math.inf, math.nan])
def test_mass_must_be_positive_and_finite(bad: float) -> None:
    with pytest.raises(ValueError, match="mass"):
        schwarzschild_radius(bad)


def test_radius_within_buchdahl_limit_is_rejected() -> None:
    m = k.SUN_MASS
    with pytest.raises(ValueError, match="Buchdahl"):
        clock_rate(1e5, mass=m, radius=buchdahl_radius(m))
    with pytest.raises(ValueError, match="Buchdahl"):
        flamm_height(1e5, mass=m, radius=schwarzschild_radius(m))


def test_r_inside_the_horizon_is_rejected() -> None:
    m = k.SUN_MASS
    r_s = schwarzschild_radius(m)
    for fn in (flamm_height, flamm_slope, clock_rate, seconds_lost_per_year):
        with pytest.raises(ValueError, match="Schwarzschild radius"):
            fn(0.5 * r_s, mass=m)
    with pytest.raises(ValueError, match="Schwarzschild radius"):
        escape_speed(0.5 * r_s, mass=m)
    with pytest.raises(ValueError, match="r must be"):
        clock_rate(-1.0, mass=m, radius=k.SUN_RADIUS)


@pytest.mark.parametrize("bad", [0.0, -1.0, math.nan])
def test_light_bending_needs_positive_b(bad: float) -> None:
    with pytest.raises(ValueError, match="b must"):
        light_bending(bad, mass=k.SUN_MASS)


# --- Properties ---

masses = st.floats(min_value=1e20, max_value=1e32)
# Compactness R / r_s from just above Buchdahl's limit to Earth-like (~7e8).
compactness = st.floats(min_value=1.125 * (1 + 1e-9), max_value=1e9)
fractions = st.floats(min_value=0.0, max_value=1.0, exclude_max=True)


@given(masses, compactness, fractions)
def test_clock_rate_is_in_zero_one_inside(mass: float, c: float, f: float) -> None:
    radius = c * schwarzschild_radius(mass)
    rate = clock_rate(f * radius, mass=mass, radius=radius)
    assert 0.0 < rate <= 1.0


@given(masses, st.floats(min_value=1.0, max_value=1e12), st.floats(min_value=1.0, max_value=1e12))
def test_clock_rate_outside_is_monotonic_and_bounded(mass: float, a: float, b: float) -> None:
    r_s = schwarzschild_radius(mass)
    lo, hi = sorted((a * r_s, b * r_s))
    assert 0.0 <= clock_rate(lo, mass=mass) <= clock_rate(hi, mass=mass) <= 1.0


@given(masses, compactness)
def test_shape_is_continuous_at_the_surface_for_any_valid_radius(mass: float, c: float) -> None:
    radius = c * schwarzschild_radius(mass)
    inside = math.nextafter(radius, 0.0)
    body = {"mass": mass, "radius": radius}
    assert flamm_height(inside, **body) == pytest.approx(flamm_height(radius, **body), rel=1e-9)
    assert flamm_slope(inside, **body) == pytest.approx(flamm_slope(radius, **body), rel=1e-6)


@given(masses, compactness, fractions, fractions)
def test_height_grows_outwards(mass: float, c: float, a: float, b: float) -> None:
    radius = c * schwarzschild_radius(mass)
    lo, hi = sorted((a * 2 * radius, b * 2 * radius))
    assert flamm_height(lo, mass=mass, radius=radius) <= flamm_height(hi, mass=mass, radius=radius)
