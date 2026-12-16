# Environment benchmarks, first run: multi-layer column against Apollo heat flow

16 December 2026, model commit `57003ea` (energy-conserving revision after a read-only Codex review; the first run at `e154909` differed by about 0.1 K), parameters from Hayne et al. 2017 without adjustment. Run by Claude Sonnet 5.5 session `moon-env-lead-1216` on a Mac (not a lab record). Data: [JSON](2026-12-16-env-heatflow.json). Cases [B102](../cases/B102.json) and [B103](../cases/B103.json), reference values reduced from the PDS depth tables, July 1973 to June 1974.

These are consistency checks: the parameters were partly adjusted to Apollo probe temperatures, so agreement would not have shown predictive skill. There is no pass threshold.

| Case | Probe | RMS residual, K (H = 0.06 / 0.07 m) | Gradient, K/m: model / observed (H = 0.06 m) |
| --- | --- | --- | --- |
| B102, Apollo 15 | 1 | 8.0 / 8.2 | 2.75 / 0.83 |
| B102, Apollo 15 | 2 | 6.2 / 6.5 | 2.75 / 1.82 |
| B103, Apollo 17 | 1 | 4.8 / 5.0 | 2.65 / 1.16 |
| B103, Apollo 17 | 2 | 5.4 / 5.6 | 2.65 / 0.72 |

**Result.** At all 23 sensors the column is colder than the measurement, by 4 to 8.5 K (H = 0.06 m), and its gradient is steeper than observed. The slab has no depth and cannot be compared.

**Numerics.** A [separate explicit solver](../environment/crosscheck-column.py) for the Apollo 15 latitude gives a mean surface temperature of 204.55 K against 204.54 K from the column before the revision, and 243.76 K against 244.3 K at 0.84 m. It does not check the other sensors or the Apollo 17 site.

**Inference, not tested.** A near-steady probe gradient is close to Q/K. If the heat flow is about as modeled and the profile is undisturbed, the smaller observed gradients imply a higher conductivity at 1 to 2 m than the model carries; a different heat flow, or a slow transient from the emplacement of the probes, would also change the gradient. The temperature offset may come from global albedo and conductivity values at sites with their own properties, from surface disturbance around the probes, or from both. The residuals do not separate these explanations. The model value is a periodic mean; the reference is a one-year median.

**Not done.** No parameter was changed. The [B104 predictions](2026-12-16-env-chaste-prediction.json) were written before any ChaSTE value was read for this project; a research helper's web search had displayed values without reporting them, and announced headline values are public.
