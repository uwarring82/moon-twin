# B104: why the column misses, first diagnosis

16 December 2026, Claude Sonnet 5.5 session `moon-env2-lead-1216`. Nothing was tuned and no model changed. The forcing, balance arithmetic and column numbers are reproduced by `node benchmarks/environment/diagnose-b104.mjs` ([output](../environment/b104-diagnosis.json), checked by `tools/check_env_diagnosis.mjs`). The numbers read from the paper's supplement come from scratch scripts that are not committed.

## Forcing
- Sun elevation, azimuth and distance from `benchmarks/environment/forcing.mjs` agree with [JPL Horizons](https://ssd.jpl.nasa.gov/api/horizons.api) (observer on the Moon, MEAN_ME) within 0.002° in elevation and cross-azimuth at the Chandrayaan-3 site (24 August to 3 September 2023) and at Apollo 11 (20 to 23 July 1969). The solar zenith angle also agrees with Diviner's own value within 0.002° at Apollo 11 in August 2023 ([B101 coverage step](2026-12-16-env-b101-coverage.md)).
- One input error of this project: the paper's supplement (Supplementary Methods) gives a total sunward slope of 10°, a 6° local plus a 4° regional slope. B104 used 6°. Noon incident flux: 570 W/m² at 6°, 649 W/m² at 10° with aspect 10° west of north.
- Column at 12:30 UTC, 28 August: 265 K flat, 290.5 K at 6°, 304 K at 10° (sensitivity, not a new result).

## Physics missing
- The paper's Table 1 gives 591 W/m² peak flux and 356 K for the probe's orientation. A surface radiating to space balances 591 W/m² at about 330 K (emissivity 0.88) without any loss into the ground.
- The paper's Methods let the surface exchange radiation with an "ambient" set to 250 K by day and 4 K by night, taken from a lander housekeeping sensor. With that term the same flux balances at about 354 K. The column has no such term. That the lander and nearby terrain really act as a full 250 K surrounding is the authors' assumption, not tested here.

## Surface parameters that differ
- The paper's 591 W/m² implies an effective albedo near 0.09 (inferred from its slope and the solar constant). The column's angle-dependent albedo is 0.28 at that incidence. The paper's emissivity is 0.88, the column's 0.95.

## The observations
- The paper's values are corrected for the probe with model factors (Supplementary Data 2), about 1.06 to 1.08 at S1 and 1.03 to 1.06 at S2 (rows sampled across the period): near noon about 27 K and 20 K above the raw readings. The factors come from a model with the same 250 K surrounding.
- Supplementary Data 1 (Diviner near the site): the "absolute temperature" column equals brightness temperature / 0.868 in all 193 rows. Median brightness temperatures from 11 to 14 h local time are 276 to 285 K; the authors' column is 318 to 328 K. This project's flat-ground value at noon is 265 K. A grey-body correction would divide by the fourth root of the emissivity. Inferred from the numbers; the authors were not asked. The paper's agreement between its flat-ground model and Diviner should not be used as support until this is settled.

## Sources
Durga Prasad et al. 2025, [article and supplement](https://doi.org/10.1038/s43247-025-02114-6). Downloaded files and their checksums are kept outside the repository.
