# B104, held-out site: the column fails against ChaSTE

16 December 2026. Model and scorer frozen at `57003ea`, predictions committed at `72f9b91`, observations added afterwards. Run once by Claude Sonnet 5.5 session `moon-env-lead-1216`. [Full scorer output](2026-12-16-env-chaste-score.json) · [case](../cases/B104.json) · [values read](../environment/B104-observations.json) · [reader](../environment/read-chaste-fig1.py).

**Observations.** 510 values (10 sensors, 51 times at 3 h steps) traced from Figure 1 of [Durga Prasad et al. 2025](https://doi.org/10.1038/s43247-025-02114-6). The authors describe them as actual in-situ temperatures after a model-based correction for the probe's own disturbance; they are not raw data. Reading uncertainty about 0.7 K.

| Run | Slope | RMS, K, all sensors | Slab against S1: RMS / mean, K |
| --- | --- | --- | --- |
| Primary, H = 0.06 m | 6° north (paper) | 106 | 53 / −53 |
| Sensitivity, H = 0.07 m | 6° north | 106 | 53 / −53 |
| Sensitivity, H = 0.06 m | 1.5° at azimuth 163° (terrain model) | 132 | 77 / −77 |

**Primary run by sensor** (model minus observation, mean): S1 (0 mm) −75 K, S2 (6 mm) −84 K, S4 (18 mm) −102 K, S8 (59 mm) −123 K, S10 (94 mm) −106 K. The column is far too cold at every sensor. On the one sensor both can be compared with, S1, the old single slab (−53 K) is closer than the column (−75 K), mainly because it uses a constant albedo of 0.11 where the column's albedo rises to about 0.3 at this low sun.

**With the assumed forcing, regolith parameters are unlikely to close the surface gap.** With the paper's position and 6° sunward slope, direct sunlight reaches at most 570 W/m² on the surface in the window, so a surface absorbing all of it and radiating with emissivity 0.95 stays below about 321 K in radiative balance. The measured 356 K (S2) needs about 865 W/m². This holds for the assumed forcing and slope and for a steady surface; it does not by itself rule out every explanation of a transient subsurface reading. The check is arithmetic, not a model fit.

**Possible reasons, inferred and not tested:** infrared and reflected light from the lander or nearby terrain; a much steeper effective slope facing the Sun at the probe; residual heating of the probe after the authors' correction; an error in this project's forcing that the Apollo 11 geometry test does not reveal. The paper reports that its own three-dimensional model reproduces the measurement; its supplement has not been read.

**Consequences.** No environment accuracy is claimed for the Chandrayaan-3 site. No parameter or model has been changed in response. B104 is now seen and is a development case (case revision 3, recorded after the pre-merge review); a new independent holdout is needed.
