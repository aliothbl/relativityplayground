# Physics notes

## Model

- **Constant speed.** The ship cruises at one speed for the whole trip.
- **Instant acceleration.** Speeding up, slowing down and the turnaround of a round trip take no time. Real trips would add a little proper time during the acceleration phases; the model leaves it out so the numbers match the textbook formulas exactly.
- **Flat spacetime.** Special relativity only: no gravity (that arrives with the `gravity` module in v0.2).
- Distances are measured in the rest frame of Earth and the destination, which are taken to be at rest relative to each other.

## Formulas

With $\beta = v/c$ and the gap $g = 1 - \beta$:

$$
\gamma = \frac{1}{\sqrt{1 - \beta^2}} = \frac{1}{\sqrt{g\,(2 - g)}}
$$

$$
t_\text{Earth} = \frac{d}{v}, \qquad t_\text{traveler} = \frac{t_\text{Earth}}{\gamma}, \qquad \Delta t = t_\text{Earth} - t_\text{traveler}
$$

A round trip covers $2d$. For the twin paradox, the stay-at-home twin ages $t_\text{Earth}$ and the traveler ages $t_\text{traveler}$.

$1 - \beta^2$ is always computed as $g\,(2 - g) = (1 - \beta)(1 + \beta)$, never by squaring $\beta$, so precision holds all the way to $g = 10^{-12}$ and beyond.

## Units

| Quantity | Unit | Value |
|---|---|---|
| Speed of light | m/s | 299,792,458 (exact, SI) |
| Julian year | s | 365.25 × 86,400 (exact, IAU) |
| Light-year | m | c × Julian year (exact, IAU) |
| Astronomical unit | m | 149,597,870,700 (exact, IAU 2012) |

Every "year" in this package is a Julian year.

## Accuracy

Results are checked against arbitrary-precision references (mpmath), against Astropy, and with property tests (Hypothesis): for example, the traveler's time never exceeds Earth's. The same test vectors (`test-vectors.json`) drive the website's TypeScript mirror.

!!! note "Known limitation"
    At everyday speeds ($\beta \lesssim 10^{-6}$) the `difference` field subtracts two nearly equal numbers and keeps only a few significant digits. A cancellation-free formula is planned for the next release.
