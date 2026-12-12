# What a traveler sees

Three effects in the `special` module describe what changes for someone moving close to light speed: distances along the motion get shorter, starlight changes color, and the stars crowd toward the front. They are the formulas behind the visual effects on [relativityplayground.com](https://relativityplayground.com).

Like the rest of `special`, every function takes the speed as `beta=` (v / c) or as `gap=` (1 − β), keyword-only. Near light speed pass `gap`: all three formulas are written so that they keep full precision as β → 1.

Angles are in radians, measured from the direction of motion: 0 is straight ahead and π straight behind.

## Length contraction

A length along the direction of motion, measured by the traveler, is shorter by the Lorentz factor:

$$
L = \frac{L_0}{\gamma} = L_0 \sqrt{1 - \beta^2}
$$

This is how the traveler "gets there so fast": in their own frame the trip itself is shorter.

```python
from relativity_playground import contracted_length

contracted_length(4.24, beta=0.99)  # 0.598...: Proxima Centauri is 0.60 ly away for you
contracted_length(4.24, gap=1e-6)  # 0.0059...: about 2 light-days
```

The unit is whatever you pass in. Lengths across the motion do not change.

## Doppler shift

Light from a star at rest, seen by the moving observer at angle θ (in the observer's own frame), has its frequency multiplied by the Doppler factor:

$$
D = \frac{1}{\gamma\,(1 - \beta\cos\theta)}, \qquad \lambda_{\text{obs}} = \frac{\lambda_0}{D}
$$

Straight ahead, $D = \sqrt{(1+\beta)/(1-\beta)}$, a blueshift. Straight behind, $D = \sqrt{(1-\beta)/(1+\beta)}$, a redshift. At θ = 90° in the observer's frame, the light is redshifted by $1/\gamma$, which is time dilation on its own.

```python
import math
from relativity_playground import doppler_factor, observed_wavelength

observed_wavelength(500, beta=0.5)  # 288.7 nm: a Sun-like peak ahead becomes ultraviolet
observed_wavelength(500, math.pi, beta=0.5)  # 866.0 nm: behind, it becomes infrared
doppler_factor(0, beta=0.5) * doppler_factor(math.pi, beta=0.5)  # 1.0
```

In the code, $1 - \beta\cos\theta$ is computed as $2\sin^2(\theta/2) + \text{gap}\cdot\cos\theta$, so the head-on factor stays exact at `gap=1e-12`.

## Aberration

A star that lies at angle θ from the direction of motion (in the frame where the stars are at rest) is seen by the traveler at a smaller angle θ′:

$$
\cos\theta' = \frac{\cos\theta + \beta}{1 + \beta\cos\theta}
\quad\Longleftrightarrow\quad
\tan\frac{\theta'}{2} = \sqrt{\frac{1-\beta}{1+\beta}}\,\tan\frac{\theta}{2}
$$

Every star moves toward the front. Near light speed almost the whole sky crowds into a small circle ahead: the "tunnel" effect. The code uses the half-angle form, which loses no digits near c.

```python
import math
from relativity_playground import aberration_angle

math.degrees(aberration_angle(math.pi / 2, beta=0.99))  # 8.1: a star at your side appears ahead
```

## How the two fit together

Aberration and Doppler describe the same light. A star at rest-frame angle θ is seen at θ′ = `aberration_angle(θ)`, with Doppler factor $D(\theta') = \gamma\,(1 + \beta\cos\theta)$. The test suite checks this identity with Hypothesis.

## Assumptions

- Constant speed, as everywhere in `special`.
- The stars are at rest in one frame (the "rest frame"); the observer moves through it.
- These are the measured effects. How a fast object *looks* in a photograph (Terrell rotation) and the change in brightness (the "searchlight" effect) are not included.
