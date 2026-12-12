"""Visual-effect formulas (v0.3): length contraction, Doppler at any angle, aberration."""

import math

import pytest
from hypothesis import given
from hypothesis import strategies as st

from relativity_playground import (
    aberration_angle,
    contracted_length,
    doppler_factor,
    lorentz_factor,
    observed_wavelength,
)

betas = st.floats(min_value=0.0, max_value=0.999999, allow_nan=False)
gaps = st.floats(min_value=1e-12, max_value=1.0, allow_nan=False)
angles = st.floats(min_value=0.0, max_value=math.pi, allow_nan=False)


# --- length contraction ---------------------------------------------------------------


def test_contraction_proxima_ruler() -> None:
    # Product spec: "4.2 light-years becomes 0.6 light-years for you" at 99% of c.
    assert round(contracted_length(4.24, beta=0.99), 2) == 0.60


def test_contraction_exact_near_c() -> None:
    gap = 1e-6
    exact = 4.24 * math.sqrt(gap * (2 - gap))
    got = contracted_length(4.24, gap=gap)
    assert abs(got - exact) / exact < 1e-12
    assert got == pytest.approx(4.24 / lorentz_factor(gap=gap), rel=1e-12)


def test_contraction_at_rest_is_rest_length() -> None:
    assert contracted_length(7.5, beta=0.0) == 7.5


@given(length=st.floats(min_value=0.0, max_value=1e30), beta=betas)
def test_contraction_never_longer(length: float, beta: float) -> None:
    assert contracted_length(length, beta=beta) <= length


@given(a=betas, b=betas)
def test_contraction_monotonic_in_speed(a: float, b: float) -> None:
    lo, hi = sorted((a, b))
    assert contracted_length(1.0, beta=hi) <= contracted_length(1.0, beta=lo)


@pytest.mark.parametrize("length", [-1.0, math.inf, math.nan])
def test_contraction_rejects_bad_length(length: float) -> None:
    with pytest.raises(ValueError):
        contracted_length(length, beta=0.5)


# --- Doppler --------------------------------------------------------------------------


def test_doppler_head_on_closed_form() -> None:
    b = 0.5
    assert doppler_factor(beta=b) == pytest.approx(math.sqrt((1 + b) / (1 - b)), rel=1e-15)
    assert doppler_factor(math.pi, beta=b) == pytest.approx(math.sqrt((1 - b) / (1 + b)), rel=1e-15)


def test_doppler_sun_like_peak_at_half_c() -> None:
    assert observed_wavelength(500.0, beta=0.5) == pytest.approx(288.675, abs=1e-3)
    assert observed_wavelength(500.0, math.pi, beta=0.5) == pytest.approx(866.025, abs=1e-3)


def test_doppler_exact_near_c() -> None:
    gap = 1e-12
    expected = math.sqrt((2 - gap) / gap)
    assert doppler_factor(gap=gap) == pytest.approx(expected, rel=1e-12)


def test_doppler_at_rest_is_one() -> None:
    for theta in (0.0, 1.0, math.pi):
        assert doppler_factor(theta, beta=0.0) == pytest.approx(1.0, rel=1e-15)


def test_doppler_transverse_is_redshift() -> None:
    # Seen at 90 degrees in the observer's frame, light is redshifted by 1/gamma.
    b = 0.8
    assert doppler_factor(math.pi / 2, beta=b) == pytest.approx(1 / lorentz_factor(beta=b))


@given(gap=gaps)
def test_doppler_forward_times_backward_is_one(gap: float) -> None:
    assert doppler_factor(0.0, gap=gap) * doppler_factor(math.pi, gap=gap) == pytest.approx(
        1.0, rel=1e-12
    )


@given(theta_a=angles, theta_b=angles, beta=betas)
def test_doppler_decreases_toward_the_back(theta_a: float, theta_b: float, beta: float) -> None:
    lo, hi = sorted((theta_a, theta_b))
    assert doppler_factor(hi, beta=beta) <= doppler_factor(lo, beta=beta) * (1 + 1e-12)


@pytest.mark.parametrize("theta", [-0.1, math.pi + 0.1, math.nan])
def test_doppler_rejects_bad_angle(theta: float) -> None:
    with pytest.raises(ValueError):
        doppler_factor(theta, beta=0.5)


@pytest.mark.parametrize("wavelength", [0.0, -1.0, math.inf])
def test_wavelength_rejects_bad_input(wavelength: float) -> None:
    with pytest.raises(ValueError):
        observed_wavelength(wavelength, beta=0.5)


# --- aberration -----------------------------------------------------------------------


def test_aberration_matches_cosine_form() -> None:
    b, theta = 0.9, 1.0
    expected = math.acos((math.cos(theta) + b) / (1 + b * math.cos(theta)))
    assert aberration_angle(theta, beta=b) == pytest.approx(expected, rel=1e-12)


def test_aberration_fixed_points() -> None:
    for gap in (1.0, 0.5, 1e-6, 1e-12):
        assert aberration_angle(0.0, gap=gap) == 0.0
        assert aberration_angle(math.pi, gap=gap) == math.pi


def test_aberration_side_star_near_c() -> None:
    # A star at 90 degrees appears at cos(theta') = beta: about 8.1 degrees at 99%.
    assert math.degrees(aberration_angle(math.pi / 2, beta=0.99)) == pytest.approx(
        math.degrees(math.acos(0.99)), rel=1e-12
    )


def test_aberration_at_rest_is_identity() -> None:
    for theta in (0.3, 1.0, 2.5):
        assert aberration_angle(theta, beta=0.0) == pytest.approx(theta, rel=1e-15)


@given(theta=angles, beta=betas)
def test_aberration_moves_stars_forward(theta: float, beta: float) -> None:
    seen = aberration_angle(theta, beta=beta)
    assert 0.0 <= seen <= math.pi
    assert seen <= theta * (1 + 1e-12)


@given(theta_a=angles, theta_b=angles, gap=gaps)
def test_aberration_monotonic(theta_a: float, theta_b: float, gap: float) -> None:
    lo, hi = sorted((theta_a, theta_b))
    assert aberration_angle(lo, gap=gap) <= aberration_angle(hi, gap=gap)


@given(theta=st.floats(min_value=0.0, max_value=3.1), beta=st.floats(0.0, 0.99))
def test_aberration_and_doppler_agree(theta: float, beta: float) -> None:
    # A star at rest-frame angle theta is seen at theta' with D = gamma (1 + beta cos theta).
    seen = aberration_angle(theta, beta=beta)
    expected = lorentz_factor(beta=beta) * (1 + beta * math.cos(theta))
    assert doppler_factor(seen, beta=beta) == pytest.approx(expected, rel=1e-9)
