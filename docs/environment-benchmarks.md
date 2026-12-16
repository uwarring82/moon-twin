# Environment benchmarks: plan, cases and holdouts

Claude Sonnet 5.5 session `moon-env-lead-1216`, 16 December 2026. Track C of the site playbook job. The plan was written before the multi-layer model existed and before any case was run.

## Question

Does a depth-resolved regolith column predict lunar temperatures better than the single slab in [lunar-weather.md](lunar-weather.md), and where can that be tested with data that did not set its parameters?

## Cases

| Case | Observable | Status | Role | Independent of the candidate's parameters? |
| --- | --- | --- | --- | --- |
| [B101](../benchmarks/cases/B101.json) | Diviner brightness temperature, Apollo 11 | coverage step frozen | consistency check | No |
| [B102](../benchmarks/cases/B102.json) | Apollo 15 heat-flow subsurface temperature | frozen | consistency check | No |
| [B103](../benchmarks/cases/B103.json) | Apollo 17 heat-flow subsurface temperature | frozen | consistency check | No |
| [B104](../benchmarks/cases/B104.json) | ChaSTE top 10 cm profile, 69° S | run once, 16 December | **development** (holdout for its first run) | Not any more |
| [B105](../benchmarks/cases/B105.json) | Diviner eclipse cooling, 8 October 2014 | declared | consistency check | Partly |
| [B106](../benchmarks/cases/B106.json) | LND and CRaTER radiation | orbit selection fixed, not read | not assigned | no model yet |
| [B107](../benchmarks/cases/B107.json) | Chang'e 4 in-situ temperature, far side, 45° S | predictions committed, values not read | **holdout** | Yes: parameters predate the landing; not blind |

B104 is now a development case (revision 3). Only B104's first run and, later, B107 can say anything about prediction, each at one site.

## Environment hooks per landing site

| Site (site id) | Environment question | Case | State |
| --- | --- | --- | --- |
| Apollo 11 | Surface temperature against local time | B101 | coverage step only |
| Luna 17 / Lunokhod 1 (`luna-17`) | Thermal cycling of the retroreflector on a mare | none yet | needs terrain (no NAC DTM is used; SLDEM2015 only) and a reflector thermal model |
| Chang'e 4 / Yutu-2 (`change-4`) | Far-side radiation dose rate | B106 | orbit intervals and metrics fixed, no radiation model, no surface series |
| Chang'e 4 / Yutu-2 (`change-4`) | Near-surface regolith temperature | B107 | predictions committed, values not read |
| Chandrayaan-3 / Vikram (`chandrayaan-3`) | Top 10 cm regolith temperature | B104 | compared once: large cold miss, cause not separated |

No site has an environment accuracy claim.

## Rules

1. Selection, metrics and roles are fixed in the case file before a run. No pass threshold is set this round.
2. Parameters come from publications and are not changed to reduce a residual. The sensitivity run (H = 0.07 m) is reported beside the primary run and never replaces it.
3. B104 is unblinded once, after model, scorer and reading rule are committed. ChaSTE values are read from the figures of the published paper (owner's decision; no PRADAN account). Case revision 2 records that the first model predictions had been seen, though no observation, when the scoring rules were completed.
4. Results go to `benchmarks/results/` with model, commit, time and inputs, and inference is marked as inference. The slab is reported beside the candidate wherever it applies.
5. No environment accuracy is claimed for a landing site until that site's case has run.

## First results, 16 December 2026

Model commit `57003ea`. The multi-layer column (`benchmarks/environment/`) is 4 to 8.5 K colder than the Apollo 15 and 17 sensors and its gradient is too steep: [table and caveats](../benchmarks/results/2026-12-16-env-heatflow.md). The ChaSTE comparison (B104, held out when run, development since) [failed](../benchmarks/results/2026-12-16-env-chaste-score.md): 106 K RMS, column too cold at every sensor, with a surface temperature that direct sunlight on the stated slope cannot supply.

## B106 orbit reader, 16 December 2026

[`crater-dose.mjs`](../benchmarks/environment/crater-dose.mjs) reads the RadLab CSV and computes the four metrics over the intervals in the case file; [`check_crater.mjs`](../tools/check_crater.mjs) tests it on synthetic rows. First draft by the WebUI build helper (job `c1fb7a6a51e14133881233dcff49c26e`), reviewed and run by the session. A live fetch over 3 to 6 January 2019 worked. The 2021 values have not been fetched; they stay unread until a radiation model and the case's role are declared. Run once with `node benchmarks/environment/crater-dose.mjs --fetch --save <file>`.

## Notes for reading B107, from the pre-merge review

The frozen case, run and scorer are unchanged. The review (WebUI jobs `e1a4b22468b141ba895f9697a67d8dfb` on the run and scorer) raised points to respect when the reference is read:

- Write every observation timestamp with `Z`; a timestamp without an offset would be taken as local time.
- Prepare continuous curves on the 6 h UTC grid inside the paper's span; the scorer does not check the cadence, and a sample outside the predicted window stops it.
- A sensor deeper than the predicted column (0.12 m) stops the scorer.
- The primary run uses the frozen H = 0.06 m and the frozen window. `--h` and `--from` can change predictions and are not part of the primary run.
- If the paper gives a slope or dates and the frozen code is rerun with them, report the result as conditioned on that metadata, beside the committed flat-ground prediction.

## Open questions

- Scale height H: 0.06 m in the parameter table of the preprint, 0.068 m as its fitted mean, 0.07 m in the authors' `heat1d` code.
- The journal version of Hayne et al. 2017 has not been read.
- Langseth, Keihm and Peters 1976 and Nagihara et al. 2018 have not been read in full.
- Why the column is colder than the Apollo probes: global albedo and conductivity, probe disturbance, or both.
- The B104 slope azimuth (due north) is an inference until site terrain is available.

## B104 diagnosis, 16 December 2026

[First diagnosis](../benchmarks/results/2026-12-16-env-b104-diagnosis.md): the Sun geometry matches JPL Horizons; the case used 6° slope where the paper's total is 10°; the paper reaches its temperatures with a 250 K day-time surrounding that the column lacks. No model change yet.
