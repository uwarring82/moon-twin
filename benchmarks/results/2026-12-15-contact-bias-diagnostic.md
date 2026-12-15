# Contact-bias sensitivity diagnostic: one convention at a time (15 December 2026)

Frozen experiment for work package WP2 of the [consolidated assessment](../../docs/reviews/2026-12-15-consolidated-assessment.md) (PR #41). Code: `benchmarks/contact-bias-diagnostic.mjs` (built by Codex, job moon-1215b-wp2, codex-high; checked by the lead), test `benchmarks/contact-bias-diagnostic.test.mjs`, machine-readable output [2026-12-15-contact-bias-diagnostic.json](2026-12-15-contact-bias-diagnostic.json) with sha256 of every input. Reproduce: `node benchmarks/contact-bias-diagnostic.mjs --json`.

## Scope
One event (lunar eclipse of 14 March 2025), one site (Eagle), refined model contacts against the unchanged linear 30 s Horizons reference. Interventions I0 to I5 were declared before the run; none was added or dropped afterwards, none was combined, nothing was fitted, no tolerance or fixture changed. Related models share ephemeris ancestry; this is a sensitivity experiment, not a physical uncertainty.

## Result (signed residual, model minus reference, seconds; contacts: first external, totality begins, totality ends, last external)
| Intervention | c1 | c2 | c3 | c4 | mean | RMS about mean |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| I0 baseline | -2.936 | -3.096 | -2.168 | -2.322 | -2.631 | 0.393 |
| I1 reference clock (TT-UTC) | +2.444 | +2.284 | +3.213 | +3.058 | +2.750 | 0.394 |
| I2 Earth radius 6371.0 km | +5.309 | +5.972 | -11.234 | -10.571 | -2.631 | 8.278 |
| I3 Sun radius 696000 km | -3.864 | -2.074 | -3.190 | -1.392 | -2.630 | 0.959 |
| I3 Sun radius 696340 km | -4.917 | -0.917 | -4.348 | -0.338 | -2.630 | 2.023 |

Sensitivity to Earth radius (I4): -1.15, -1.27, +1.27, +1.16 s per km for the four contacts; to Sun radius about 0.003 s per km. The reference side moves by at most 0.07 s with coarser sampling (60 s and 120 s) and by at most 0.006 s with cubic interpolation (I5).

## What this shows and does not show
- The common offset (97.8 % of the mean-square residual) is not removed by any single radius change: radius changes act with opposite sign on the external and the total contacts, so they spread the residuals and leave the mean unchanged.
- The clock change moves all four contacts by the same +5.380 s and flips the sign of the mean. This is the known mixed result of the earlier clock experiment; it does not identify the clock as the cause, and no offset was fitted.
- Reference interpolation and sampling are ruled out as the source at the 0.07 s level.
- Not tested here (need a pinned SPICE calculation or new Horizons queries, as the assessment states): frame (analytic IAU against MEAN_ME), observer position and height, light-time and aberration conventions, limb shape. The next increment keeps this frozen design and adds those, one at a time.

## Limits found in review (WebUI gpt-sol job 05bef695, useful), kept open
- I5 changes only the reference side: its "residual" columns repeat I0 by design; the information is `reference_contacts` (shift from the linear 30 s reference). This duplicate is a presentation gap in the first build, left as built and stated here.
- Every probe reuses I0's event and search window (fixed-event sensitivity); it cannot show whether a change would alter event selection in production.
- I1: the clock callback receives an ISO string, so epochs are truncated to milliseconds; the +5.3796 s shift against +5.3815 s in the 12 December report (2 ms) is of that order.
- I4 uses one step per body: no convergence or linearity test, and combined radius changes are not implied.
- Sun and Earth rows are paired by index; the fixtures are checked for equal epochs in `eclipseContacts`, but the cubic stencil is not separately checked at the ends of the table. Coarsening starts at phase zero only.
- Rerunning I0 after the probes was not added as a test; the output is byte-identical across two runs, and the radii are restored (tested).
