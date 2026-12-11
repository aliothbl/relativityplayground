# relativity-playground

Exact special relativity formulas (Lorentz factor, trip times, twin paradox) behind [relativityplayground.com](https://relativityplayground.com). Pure Python 3.11+, no dependencies.

```python
from relativity_playground import trip_times, constants as k

t = trip_times(k.light_years_to_meters(4.24), beta=0.99)  # Proxima Centauri at 99% of c
print(k.seconds_to_years(t.earth), k.seconds_to_years(t.traveler))  # 4.28..., 0.60...
```

Near light speed, pass `gap = 1 - beta` instead of `beta` (e.g. `gap=1e-6` for 99.9999%) to keep full precision.
