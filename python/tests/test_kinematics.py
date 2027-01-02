"""Kinematics (Didactic Lab): the spec's reference cases, cross-checks and properties."""

import math

import mpmath
import pytest
from hypothesis import given
from hypothesis import strategies as st

from relativity_playground import (
    add_velocities,
    beaming,
    doppler_factor,
    elevator_light_drop,
    interval_class,
    light_clock,
    lorentz_event,
    lorentz_factor,
    newton_shortfall,
    order_can_flip,
    simultaneity_offset,
    spacetime_interval,
)
from relativity_playground.constants import SPEED_OF_LIGHT, STANDARD_GRAVITY

C = SPEED_OF_LIGHT  # m/s, exact
KMH = 1000.0 / 3600.0

# --- reference cases (docs/didactic-lab-spec.md § Physics and tests) -----------------------


@pytest.mark.parametrize("v", [0.0, 1e-9, 0.1, 0.5, 0.8, 0.99, 0.999999, -0.7])
def test_light_on_the_train_is_exactly_c(v: float) -> None:
    assert add_velocities(1.0, v) == 1.0
    assert add_velocities(-1.0, v) == -1.0


def test_high_speed_addition() -> None:
    w = add_velocities(0.5, 0.8)
    assert w == pytest.approx(1.3 / 1.4, rel=1e-15)
    assert round(w, 3) == 0.929
    assert newton_shortfall(0.5, 0.8) == pytest.approx(1.3 - 1.3 / 1.4, rel=1e-14)


def test_low_speed_addition_is_newton_within_a_nanometre_per_second() -> None:
    u, v = 100 * KMH / C, 300 * KMH / C
    w_ms = add_velocities(u, v) * C
    assert abs(w_ms - 400 * KMH) < 1e-9  # the spec: under 1 nm/s from Newton's 400 km/h
    short_ms = newton_shortfall(u, v) * C
    assert 0.0 < short_ms < 1e-9
    # Against 50-digit arithmetic: the shortfall keeps its digits (no cancellation).
    mpmath.mp.dps = 50
    mu, mv = mpmath.mpf(u), mpmath.mpf(v)
    exact = (mu + mv) - (mu + mv) / (1 + mu * mv)
    assert newton_shortfall(u, v) == pytest.approx(float(exact), rel=1e-14)


def test_light_clock_at_0_6c() -> None:
    clock = light_clock(1.0, beta=0.6)
    assert clock.gamma == pytest.approx(1.25, rel=1e-15)
    assert clock.observed_tick / clock.proper_tick == pytest.approx(1.25, rel=1e-15)
    # 5 platform ticks for 4 train ticks: in 5 proper ticks of time the train clock shows 4.
    assert 5 * clock.proper_tick / clock.observed_tick == pytest.approx(4.0, rel=1e-15)


@pytest.mark.parametrize("beta", [0.0, 0.3, 0.6, 0.9, 0.999])
@pytest.mark.parametrize("distance", [0.15, 1.0, 1000.0])
def test_light_clock_pythagoras_and_independence_of_the_mirror_distance(
    beta: float, distance: float
) -> None:
    clock = light_clock(distance, beta=beta)
    assert clock.path**2 == pytest.approx(clock.rest_leg**2 + clock.travel_leg**2, rel=1e-12)
    assert clock.observed_tick / clock.proper_tick == pytest.approx(
        lorentz_factor(beta=beta), rel=1e-14
    )
    assert clock.proper_tick == pytest.approx(2 * distance / C, rel=1e-15)


def test_strikes_on_a_400_m_train_at_half_c() -> None:
    dt = simultaneity_offset(400.0, beta=0.5)
    assert dt == pytest.approx(0.667e-6, rel=1e-3)
    # Same answer from the Lorentz transformation of the two platform-simultaneous strikes.
    half = 200.0 / lorentz_factor(beta=0.5)  # train ends on the platform (contracted)
    _, t_front = lorentz_event(half, 0.0, beta=0.5)
    _, t_back = lorentz_event(-half, 0.0, beta=0.5)
    assert t_back - t_front == pytest.approx(dt, rel=1e-14)
    assert t_front < t_back  # the front strike happens first on the train


@pytest.mark.parametrize("beta", [0.0, 0.1, 0.5, 0.9, 0.99, 0.999999])
def test_timelike_order_never_flips(beta: float) -> None:
    dx, dt = 100.0, 1e-6  # 1 µs apart, 100 m apart: inside the light cone (c dt ≈ 300 m)
    assert interval_class(dx, dt) == "timelike" and not order_can_flip(dx, dt)
    for sign in (1.0, -1.0):
        _, t1 = lorentz_event(0.0, 0.0, beta=beta)
        _, t2 = lorentz_event(sign * dx, dt, beta=beta)
        assert t2 > t1


def test_spacelike_order_flips_for_some_observer() -> None:
    dx, dt = 1000.0, 1e-6  # c dt ≈ 300 m < 1000 m
    assert interval_class(dx, dt) == "spacelike" and order_can_flip(dx, dt)
    _, t2 = lorentz_event(dx, dt, beta=0.5)
    assert t2 < 0.0  # second event now comes first


def test_lightlike() -> None:
    assert interval_class(C, 1.0) == "lightlike"
    assert not order_can_flip(C, 1.0)
    assert spacetime_interval(C, 1.0) == 0.0


def test_beaming_is_doppler_to_the_fourth() -> None:
    assert beaming(0.0, beta=0.0) == 1.0
    ahead, behind = beaming(0.0, beta=0.5), beaming(math.pi, beta=0.5)
    assert ahead == pytest.approx(9.0, rel=1e-14)  # D = sqrt(3)
    assert behind == pytest.approx(1 / 9.0, rel=1e-14)
    assert beaming(1.0, beta=0.9) == pytest.approx(doppler_factor(1.0, beta=0.9) ** 4, rel=1e-15)


def test_gap_and_beta_agree() -> None:
    assert lorentz_event(5.0, 2e-8, gap=0.4) == pytest.approx(lorentz_event(5.0, 2e-8, beta=0.6))
    assert light_clock(2.0, gap=0.4).gamma == pytest.approx(light_clock(2.0, beta=0.6).gamma)
    assert simultaneity_offset(3.0, gap=0.5) == simultaneity_offset(3.0, beta=0.5)


@pytest.mark.parametrize(
    "call",
    [
        lambda: add_velocities(1.1, 0.0),
        lambda: add_velocities(0.0, 1.0),
        lambda: add_velocities(math.nan, 0.0),
        lambda: light_clock(0.0, beta=0.5),
        lambda: light_clock(1.0, beta=1.0),
        lambda: lorentz_event(math.inf, 0.0, beta=0.5),
        lambda: simultaneity_offset(-1.0, beta=0.5),
        lambda: spacetime_interval(math.nan, 0.0),
        lambda: lorentz_event(0.0, 0.0),
    ],
)
def test_invalid_input_raises(call: object) -> None:
    with pytest.raises(ValueError):
        call()  # type: ignore[operator]


# --- properties -------------------------------------------------------------------------------

subluminal = st.floats(min_value=-0.999999, max_value=0.999999)
frame_betas = st.floats(min_value=0.0, max_value=0.999999)
coords = st.floats(min_value=-1e9, max_value=1e9)
times = st.floats(min_value=-10.0, max_value=10.0)


@given(subluminal, subluminal)
def test_sum_stays_below_c(u: float, v: float) -> None:
    assert abs(add_velocities(u, v)) < 1.0


@given(subluminal, subluminal)
def test_sum_adds_rapidities(u: float, v: float) -> None:
    expected = math.tanh(math.atanh(u) + math.atanh(v))
    assert add_velocities(u, v) == pytest.approx(expected, rel=1e-9, abs=1e-15)


@given(subluminal, subluminal)
def test_sum_is_symmetric(u: float, v: float) -> None:
    assert add_velocities(u, v) == add_velocities(v, u)


@given(coords, times, frame_betas)
def test_lorentz_preserves_the_interval(x: float, t: float, beta: float) -> None:
    xp, tp = lorentz_event(x, t, beta=beta)
    s2 = (C * t) ** 2 - x**2
    s2p = (C * tp) ** 2 - xp**2
    scale = (C * t) ** 2 + x**2
    assert abs(s2p - s2) <= 1e-9 * lorentz_factor(beta=beta) ** 2 * scale + 1e-9


@given(coords, times, frame_betas)
def test_lorentz_round_trips(x: float, t: float, beta: float) -> None:
    xp, tp = lorentz_event(x, t, beta=beta)
    # Back: the original frame moves at -beta relative to the primed one.
    gamma = lorentz_factor(beta=beta)
    xb, tb = gamma * (xp + beta * C * tp), gamma * (tp + beta * xp / C)
    tol = 1e-9 * gamma**2
    assert xb == pytest.approx(x, rel=tol, abs=tol * (abs(x) + C * abs(t)) + 1e-6)
    assert tb == pytest.approx(t, rel=tol, abs=tol * (abs(t) + abs(x) / C) + 1e-15)


# lib/elevator-light-drop
def test_elevator_light_drop_everyday_is_half_a_t_squared() -> None:
    assert STANDARD_GRAVITY == 9.80665
    drop = elevator_light_drop(3.0, STANDARD_GRAVITY)
    assert drop == pytest.approx(0.5 * STANDARD_GRAVITY * (3.0 / C) ** 2, rel=1e-14)
    assert drop == pytest.approx(4.91e-16, rel=1e-3)


@given(
    width=st.floats(min_value=1e-3, max_value=1e17),
    acceleration=st.floats(min_value=1e-3, max_value=1e18),
)
def test_elevator_light_drop_follows_the_hyperbola(width: float, acceleration: float) -> None:
    """lib/elevator-light-drop: (1 + ad/c^2)^2 - (at/c)^2 = 1, slower than light."""
    drop = elevator_light_drop(width, acceleration)
    k = acceleration / C**2
    # Expanded so the 1s cancel exactly: 2 k d + (k d)^2 = (k width)^2.
    assert 2 * k * drop + (k * drop) ** 2 == pytest.approx((k * width) ** 2, rel=1e-12)
    assert 0.0 < drop <= width * (1 + 1e-15)


def test_elevator_light_drop_limits() -> None:
    """lib/elevator-light-drop: no width or no acceleration, no drop; bad input is refused."""
    assert elevator_light_drop(0.0, 9.8) == 0.0
    assert elevator_light_drop(3.0, 0.0) == 0.0
    # Huge but finite input: the floor nearly keeps up with the light, never nan or inf.
    assert elevator_light_drop(1e160, 1e10) == pytest.approx(1e160)
    assert elevator_light_drop(1e200, 1e200) == 1e200
    for bad in (-1.0, math.inf, math.nan):
        with pytest.raises(ValueError, match="width"):
            elevator_light_drop(bad, 9.8)
        with pytest.raises(ValueError, match="acceleration"):
            elevator_light_drop(3.0, bad)
