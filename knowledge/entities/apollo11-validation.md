# Apollo 11 model comparisons

Declared comparison gates, reference ancestry and the distinction between reproducible residuals and established physical accuracy.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:91cee802279069400581d5a608ce56b3faa4d4319542cc55a4d175e702cdbc34
Default source revision: 02f212b3bf788b5d4d3770867a567c5d5101ce89

## B002 preserves its original 60-second gate

Claim ID: a11-b002-original-60s-gate

Human review status was not recorded.

B002 retains the original predeclared 60-second primary tolerance for the four March 2025 eclipse contacts at Eagle. Its historical baseline is preserved; this tolerance is not a statistical uncertainty.

Evidence: computed; assessment: model-intercomparison.
Applicability: model-capability; Benchmark contract for one archived eclipse at one site; the benchmark date is not a validity interval for the knowledge statement.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; A pass threshold is not a standard uncertainty or a general physical accuracy estimate.

### Limitations

- Do not rewrite the original criterion when reporting a tighter subsequent check.
- The scope does not cover every eclipse or every lunar location.

### Evidence records

- qualifies: [benchmarks/cases/B002.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/benchmarks/cases/B002.json); json-pointer: /criteria_note.
  SHA-256: 911fa4526d1e820e3fe55efa40aa2ec7fd5da652d5492c6fcbf581925f53e667
  Excerpt: 60 s preserves the predeclared historical B002 primary gate from the original baseline. The separately reported 5 s claim from docs/solar-system.md is now also enforced by tools/check_sky.mjs against the separately acquired one-minute reference; its peak gate remains 60 s. Neither tolerance is a statistical uncertainty. The historical baseline and its thresholds are not rewritten.
  Source horizons: [Horizons ephemeris API](https://ssd-api.jpl.nasa.gov/doc/horizons.html)
- qualifies: [benchmarks/cases/B002.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/benchmarks/cases/B002.json); json-pointer: /conventions/scope.
  SHA-256: 911fa4526d1e820e3fe55efa40aa2ec7fd5da652d5492c6fcbf581925f53e667
  Excerpt: One eclipse at one fixed site; no claim about all events or 1900-2100 coverage
  Source horizons: [Horizons ephemeris API](https://ssd-api.jpl.nasa.gov/doc/horizons.html)

Related claim IDs: a11-b002-separate-5s-gate, a11-b002-physical-accuracy-unknown

## Eclipse intercomparison leaves physical accuracy unknown

Claim ID: a11-b002-physical-accuracy-unknown

Human review status was not recorded.

The eclipse checks compare geometric models and interpolated ephemerides with shared JPL ancestry. They provide no independent measured irradiance validation or complete physical uncertainty budget; reference/model uncertainties and their covariance remain unquantified.

Evidence: computed; assessment: accuracy-indeterminate.
Applicability: model-capability; Assessment of the available Eagle eclipse comparisons, not a claim that all aspects of the model are untested.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Unknown uncertainty and covariance remain unknown rather than being replaced by zero or a tolerance.

### Limitations

- An inter-model residual is not automatically an error relative to nature.
- Shared development ancestry prevents treating the references as independent observations.

### Evidence records

- qualifies: [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/validation/plan.json); json-pointer: /layers/1/physical_accuracy_missing_reason.
  SHA-256: 09754cc3ce4e2417321ead7b653e103c86cf34162eb4adfb469d32b1531ff37a
  Excerpt: This compares approximate geometric models and interpolated ephemerides with shared JPL ancestry. Reference/model uncertainties and their covariance are unquantified; no measured irradiance curve or full physical error budget is available.
  Source horizons: [Horizons ephemeris API](https://ssd-api.jpl.nasa.gov/doc/horizons.html)
- qualifies: [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/validation/plan.json); json-pointer: /layers/1/reference_ancestry.
  SHA-256: 09754cc3ce4e2417321ead7b653e103c86cf34162eb4adfb469d32b1531ff37a
  Excerpt: Horizons and Astronomy Engine have related JPL comparison ancestry; separate implementations and acquisitions do not establish statistically independent errors.
  Source horizons: [Horizons ephemeris API](https://ssd-api.jpl.nasa.gov/doc/horizons.html)
- qualifies: [benchmarks/cases/B002.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/benchmarks/cases/B002.json); json-pointer: /conventions/scope.
  SHA-256: 911fa4526d1e820e3fe55efa40aa2ec7fd5da652d5492c6fcbf581925f53e667
  Excerpt: One eclipse at one fixed site; no claim about all events or 1900-2100 coverage
  Source horizons: [Horizons ephemeris API](https://ssd-api.jpl.nasa.gov/doc/horizons.html)

Related claim IDs: a11-b002-original-60s-gate, a11-b002-separate-5s-gate, a11-b008-conditional-diagnostic, a11-temperature-accuracy-unknown

## The tighter 5-second checks are separate

Claim ID: a11-b002-separate-5s-gate

Human review status was not recorded.

B002 separately reports a 5-second contact claim against its archived reference series. The production sky test also enforces 5 seconds using a separately acquired one-minute Horizons series, while its sampled-peak tolerance remains 60 seconds.

Evidence: computed; assessment: model-intercomparison.
Applicability: model-capability; Describes distinct validation gates and reference acquisitions; it does not declare universal 5-second accuracy.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Neither contact tolerance nor the peak tolerance is a statistical uncertainty.

### Limitations

- Separately acquired series can share the same model ancestry.
- Agreement at the archived event does not establish accuracy at arbitrary times or sites.

### Evidence records

- qualifies: [benchmarks/cases/B002.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/benchmarks/cases/B002.json); json-pointer: /criteria_note.
  SHA-256: 911fa4526d1e820e3fe55efa40aa2ec7fd5da652d5492c6fcbf581925f53e667
  Excerpt: 60 s preserves the predeclared historical B002 primary gate from the original baseline. The separately reported 5 s claim from docs/solar-system.md is now also enforced by tools/check_sky.mjs against the separately acquired one-minute reference; its peak gate remains 60 s. Neither tolerance is a statistical uncertainty. The historical baseline and its thresholds are not rewritten.
  Source horizons: [Horizons ephemeris API](https://ssd-api.jpl.nasa.gov/doc/horizons.html)
- documents-implementation: [benchmarks/README.md](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/benchmarks/README.md); text: (whole text).
  SHA-256: 52e454a836b2824223367da274bc7397423bd0682a6fda52285a603b72fb8a65
  Excerpt: | B002 `published_claim` | 5 s | Separately assesses the tighter documented contact claim against the same 30 s series |
  Source horizons: [Horizons ephemeris API](https://ssd-api.jpl.nasa.gov/doc/horizons.html)
- qualifies: [benchmarks/README.md](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/benchmarks/README.md); text: (whole text).
  SHA-256: 52e454a836b2824223367da274bc7397423bd0682a6fda52285a603b72fb8a65
  Excerpt: Both captures use the same Horizons solution and are related model evidence, not independent observations.
  Source horizons: [Horizons ephemeris API](https://ssd-api.jpl.nasa.gov/doc/horizons.html)

Related claim IDs: a11-b002-original-60s-gate, a11-b002-physical-accuracy-unknown

## B008 is a conditional photographic diagnostic

Claim ID: a11-b008-conditional-diagnostic

Human review status was not recorded.

B008 compares reflector aperture-centre projections with manually located features in one retained Apollo photograph. Fitted controls and check features share the same image and calibration. The residuals do not establish absolute dimensions, calibrated camera pose or independent physical accuracy.

Evidence: computed; assessment: accuracy-indeterminate.
Applicability: model-capability; Diagnostic capability of the retained protocol; its source photograph is historical, while this claim describes the present comparison method.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Manual picking, film/scan/lens distortion, aperture depth and common calibration covariance are unquantified.

### Limitations

- Features excluded from a fit are not automatically an independent observational dataset.
- Missing selected observations remain missing.
- Successful execution of the machinery does not assign a physical pass verdict.

### Evidence records

- qualifies: [benchmarks/cases/B008.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/benchmarks/cases/B008.json); json-pointer: /check_selection/role.
  SHA-256: 2566377db931b8e6700a7865f6771b2c52e88b3689d4c47006f26ee0afd4a609
  Excerpt: same-photograph features excluded from homography fitting; diagnostic checks, not independent held-out photographs
  Source a11-photo-5952-jsc: [NASA JSC Gateway: AS11-40-5952](https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=5952&mission=AS11&roll=40)
- qualifies: [benchmarks/cases/B008.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/benchmarks/cases/B008.json); json-pointer: /scope_limits/0.
  SHA-256: 2566377db931b8e6700a7865f6771b2c52e88b3689d4c47006f26ee0afd4a609
  Excerpt: A free planar homography absorbs panel scale, aspect ratio and perspective. This diagnostic cannot establish absolute dimensions, a metric camera pose, lens calibration, terrain registration, lunar yaw or the full three-dimensional scene.
  Source a11-photo-5952-jsc: [NASA JSC Gateway: AS11-40-5952](https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=5952&mission=AS11&roll=40)
- documents-implementation: [benchmarks/cases/B008.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/benchmarks/cases/B008.json); json-pointer: /criteria/note.
  SHA-256: 2566377db931b8e6700a7865f6771b2c52e88b3689d4c47006f26ee0afd4a609
  Excerpt: Successful execution validates the comparison machinery and coverage. No physical accuracy threshold, standard uncertainty, goodness-of-fit probability or photographic pass verdict is assigned from these residuals.
- qualifies: [benchmarks/cases/B008.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/benchmarks/cases/B008.json); json-pointer: /independence/same_photo_checks.
  SHA-256: 2566377db931b8e6700a7865f6771b2c52e88b3689d4c47006f26ee0afd4a609
  Excerpt: All controls and checks share one film frame, scan, calibration and distortion field. Exclusion from fitting is narrower than independent observational validation.
  Source a11-photo-5952-jsc: [NASA JSC Gateway: AS11-40-5952](https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=5952&mission=AS11&roll=40)

Related claim IDs: a11-b002-physical-accuracy-unknown, a11-terrain-datums
