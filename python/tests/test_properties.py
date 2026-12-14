"""Property tests: invariants that must hold for every valid input."""

import math

from hypothesis import given
from hypothesis import strategies as st

from relativity_playground import lorentz_factor, trip_times, twin_ages

betas = st.floats(min_value=0.0, max_value=1.0, exclude_max=True)
moving_betas = st.floats(min_value=1e-9, max_value=1.0, exclude_max=True)
gaps = st.floats(min_value=1e-15, max_value=1.0)
moving_gaps = st.floats(min_value=1e-15, max_value=1.0, exclude_max=True)
distances = st.floats(min_value=0.0, max_value=1e26)  # up to ~10 billion light-years
ages = st.floats(min_value=0.0, max_value=150.0)


@given(betas)
def test_gamma_is_at_least_one(beta: float) -> None:
    assert lorentz_factor(beta=beta) >= 1.0


@given(gaps)
def test_gamma_from_gap_is_at_least_one(gap: float) -> None:
    assert lorentz_factor(gap=gap) >= 1.0


@given(betas, betas)
def test_gamma_is_monotonic_in_beta(a: float, b: float) -> None:
    lo, hi = sorted((a, b))
    # Within 1 ulp: for beta below ~1e-10 the beta → gap conversion (1 - beta) rounds, so gamma
    # can come out as 1 + 2.2e-16 instead of 1.0 (Hypothesis found beta = 7.98e-11 vs 1e-9,
    # 2026-12-14). Far below any shown digit; the gap form is what keeps near-c exact (P-7).
    g_lo, g_hi = lorentz_factor(beta=lo), lorentz_factor(beta=hi)
    assert g_lo <= g_hi + math.ulp(g_hi)


@given(gaps, gaps)
def test_gamma_is_monotonic_in_gap(a: float, b: float) -> None:
    small, large = sorted((a, b))
    assert lorentz_factor(gap=small) >= lorentz_factor(gap=large)


@given(distances, moving_betas, st.booleans())
def test_traveler_time_never_exceeds_earth_time(d: float, beta: float, rt: bool) -> None:
    t = trip_times(d, beta=beta, round_trip=rt)
    assert 0.0 <= t.traveler <= t.earth
    assert t.difference >= 0.0


@given(distances, moving_gaps)
def test_traveler_time_never_exceeds_earth_time_near_c(d: float, gap: float) -> None:
    t = trip_times(d, gap=gap)
    assert 0.0 <= t.traveler <= t.earth


@given(st.floats(min_value=1e12, max_value=1e26), moving_betas, ages, ages)
def test_traveling_twin_never_ends_older(d: float, beta: float, a: float, b: float) -> None:
    result = twin_ages(d, beta=beta, traveler_age=a, stay_at_home_age=b)
    # Ages are sums (start age + trip time), each rounded once; at tiny beta the true gap
    # (~1e-13 years) is below one ulp of a ~2e5-year age, so allow a few ulps of rounding.
    slack = 4 * math.ulp(max(result.traveler, result.stay_at_home))
    assert result.traveler - a <= result.stay_at_home - b + slack
