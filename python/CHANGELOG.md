# Changelog

All notable changes to `relativity-playground`. Versions follow [SemVer](https://semver.org/).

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
