# Environment benchmarks, first run: multi-layer column against Apollo heat flow

16 December 2026, model commit `e154909`, parameters from Hayne et al. 2017 without adjustment. Run by Claude Sonnet 5.5 session `moon-env-lead-1216` on a Mac (not a `qsim-ops` record). Data: [JSON](2026-12-16-env-heatflow.json). Cases [B102](../cases/B102.json) and [B103](../cases/B103.json), reference values reduced from the PDS depth tables, July 1973 to June 1974.

These are consistency checks: the parameters were partly adjusted to Apollo probe temperatures, so agreement would not have shown predictive skill. There is no pass threshold.

| Case | Probe | RMS residual, K (H = 0.06 / 0.07 m) | Gradient, K/m: model / observed (H = 0.06 m) |
| --- | --- | --- | --- |
| B102, Apollo 15 | 1 | 7.9 / 8.2 | 2.74 / 0.83 |
| B102, Apollo 15 | 2 | 6.2 / 6.4 | 2.76 / 1.82 |
| B103, Apollo 17 | 1 | 4.7 / 5.0 | 2.65 / 1.16 |
| B103, Apollo 17 | 2 | 5.3 / 5.5 | 2.65 / 0.72 |

**Result.** At all 23 sensors the column is colder than the measurement, by 4 to 8 K, and its gradient is steeper than observed. The slab has no depth and cannot be compared.

**Numerics.** A separate explicit solver agrees with the column on the mean surface temperature (204.55 against 204.54 K) and, within 0.6 K, on the temperature at 0.84 m. The default spin-up tolerance contributes about 0.1 K.

**Inference, not tested.** The steep gradient follows from the modeled deep conductivity, since the gradient is close to Q/K; the probes suggest a higher conductivity at 1 to 2 m than the model carries. The temperature offset may come from global albedo and conductivity values at sites with their own properties, from disturbance of the surface around the probes, or from both. This run cannot separate these.

**Not done.** No parameter was changed. The B104 predictions were written [before any ChaSTE value was read](2026-12-16-env-chaste-prediction.json).
