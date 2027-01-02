# Changelog

All notable changes to `relativity-playground`. Versions follow [SemVer](https://semver.org/).

## Unreleased

### Added
- `kinematics.elevator_light_drop`: how far light drops while crossing an accelerating cabin (Einstein's elevator), and the constant `STANDARD_GRAVITY`; test vectors included.

## 0.4.0 — 2026-12-14

### Added
- `kinematics` module, the formulas behind the Didactic Lab:
  - `add_velocities`: light stays exactly c;
  - `newton_shortfall`: computed without cancellation;
  - `light_clock` and its Pythagoras triangle (`LightClock`);
  - `lorentz_event`, `simultaneity_offset`;
  - `spacetime_interval`, `interval_class`, `order_can_flip`;
  - `beaming` (D⁴).
- Test vectors for every new function (1053 cases in all); docs page "Kinematics: why relativity works".

## 0.3.0 — 2026-12-12

### Added
- `special`: `contracted_length` (L₀/γ), `doppler_factor` and `observed_wavelength` (light from a star seen at any angle from the direction of motion), `aberration_angle` (stars crowd toward the front). All keep full precision near light speed when given `gap=`.
- Test vectors for every new function (790 cases in all); docs page "What a traveler sees".

## 0.2.0 — 2026-12-12

### Added
- `gravity` module: `orbit_clock_rate` (exact circular Schwarzschild orbit), `circular_orbit_speed`, `weak_field_terms` (gravity and speed shifts, separately), `drift_per_day`, `gps_drift` (about +45.7, −7.2 and +38.4 µs/day, and 11.5 km/day of position error) and `GPS_ORBIT_RADIUS`.
- Test vectors for every new function (538 cases in all); docs page "Clocks in gravity"; the API reference now lists `curvature` and `gravity`.

## 0.1.0 — 2026-12-12

### Added
- `special` module: Lorentz factor (from `beta` or `gap`), trip times, twin ages, dilated time.
- `constants` module: CODATA/IAU constants and unit helpers.
- `curvature` module: Schwarzschild radius, Buchdahl's limit, Flamm's paraboloid with the interior cap, clock rate inside and outside a body, seconds lost per year, escape speed, light bending.
- Test vectors shared with the website, docs site, twin paradox notebook.
