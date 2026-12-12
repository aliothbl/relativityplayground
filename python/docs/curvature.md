# Curved spacetime

The `curvature` module describes space and time around **one non-rotating, spherical body**: a planet, a star, a neutron star, or a black hole. It is the exact Schwarzschild solution of general relativity. These are the same numbers the website's Spacetime Fabric scenario draws.

## Model

- **One body, no rotation.** Spinning bodies (Kerr metric, frame dragging) are out of scope.
- **Uniform density inside.** A star or planet of radius $R$ has the same density everywhere, which gives closed-form interior formulas.
- **Static.** No body can be static if $R \le \tfrac{9}{8} r_s$ (Buchdahl's limit). The library raises `ValueError` for such a radius; pass `radius=None` for a black hole instead.
- **SI units throughout.** Masses in kg, distances in m measured from the centre, speeds in m/s, angles in radians.

## Formulas

The Schwarzschild radius is $r_s = 2GM/c^2$.

**Shape of space.** The equatorial slice of space, drawn as a surface (an *embedding diagram*). Outside the body it is Flamm's paraboloid; inside, a spherical cap that meets it with the same height and slope at $R$:

$$
z(r) = 2\sqrt{r_s\,(r - r_s)} \quad (r \ge R), \qquad
z(r) = C - \sqrt{a^2 - r^2},\; a = \sqrt{R^3/r_s} \quad (r < R)
$$

**Clock rate**, relative to a clock far away:

$$
\frac{d\tau}{dt} = \sqrt{1 - \frac{r_s}{r}} \quad (r \ge R), \qquad
\frac{d\tau}{dt} = \tfrac{3}{2}\sqrt{1 - \frac{r_s}{R}} - \tfrac{1}{2}\sqrt{1 - \frac{r_s r^2}{R^3}} \quad (r < R)
$$

**Escape speed:** $c\sqrt{r_s/r}$. **Light bending** for a ray passing at distance $b$: $2 r_s / b$ radians. This is the weak-field result, valid when $b \gg r_s$.

### Precision

Two expressions are rewritten so that nothing cancels:

- **Inside height.** For the Earth, $C$ is about $10^{11}$ m while the result is a few hundred metres, so $C - \sqrt{a^2 - r^2}$ is computed as $z(R) - (R^2 - r^2) / \left(\sqrt{a^2 - R^2} + \sqrt{a^2 - r^2}\right)$.
- **Seconds lost per year.** $1 - \sqrt{1 - x}$ is computed as $x / (1 + \sqrt{1 - x})$, which stays exact even when $x$ is $10^{-9}$, as at the Earth's surface.

## Reference values

| Case | Value |
|---|---|
| Earth Schwarzschild radius | 8.87 mm |
| Sun Schwarzschild radius | 2.95 km |
| Earth sea-level clock vs far away | 0.022 s slower per year |
| Sun surface clock vs far away | 67 s slower per year |
| Neutron star, 1.4 solar masses, R = 12 km | clock rate 0.81 |
| Light grazing the Sun | 1.75 arcseconds |

## Constants

| Quantity | Value | Source |
|---|---|---|
| G | 6.67430 × 10⁻¹¹ m³ kg⁻¹ s⁻² | CODATA 2018 (measured) |
| Solar GM | 1.3271244 × 10²⁰ m³/s² | IAU 2015 nominal |
| Solar radius | 6.957 × 10⁸ m | IAU 2015 nominal |
| Earth GM | 3.986004 × 10¹⁴ m³/s² | IAU 2015 nominal |
| Earth equatorial radius | 6.3781 × 10⁶ m | IAU 2015 nominal |

Masses are the nominal GM divided by G.

The notebook `notebooks/spacetime_well.ipynb` draws the well in 3D for the Earth, a neutron star and a black hole.

## API reference

::: relativity_playground.curvature
