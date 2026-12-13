# Lunar Model Observatory — design record v0.2 (2026-12-12)

Status: two executable model intercomparisons with archived JPL responses, plus one conditional photographic diagnostic (B008). Measured numerical sensitivities and an isolated clock experiment remain separate from image evidence. Moon Twin remains the simulation; the observatory is its assessment layer. External institutional models are benchmark counterparts, not presumed collaborators or ground truth. No claim is made that other teams avoid intercomparison. [First results and interpretation](results/2026-12-12-baseline.md) · [Combined-source checkpoint](results/2026-12-12-combined.md)

[Original session handoff — completed work, exact checkpoints and next steps](HANDOFF.md). The combined checkout includes the FAIR/observation contribution from [PR #3](https://github.com/uwarring82/moon-twin/pull/3). The original handoffs and baseline are retained as historical evidence; see the [project handoff](../HANDOFF.md) for the combined state.

## Architecture and coordination

- Issue [#1](https://github.com/uwarring82/moon-twin/issues/1) tracks live/archival feed ingestion, freshness, provenance, source IDs, normalized units and state selection. Benchmarks consume immutable reference snapshots. The small serial Horizons acquisition tool is an explicit reproducibility utility, not a scheduled live-feed service. Both native Horizons captures and their producer/provenance records are retained.
- The read-only reference adapter supplies observable, epoch/interval, location, frame, units, source/version, query and verified hashes. Computed Horizons references retain their own strict schema: the [observation schema](../data/environment/schemas/observation-manifest.schema.json) describes spacecraft measurements and does not admit ephemeris outputs. The shared [FAIR inventory](../data/metadata/inventory.json) connects their provenance without weakening either scientific contract. Keep Now, replay and sandbox distinct.
- The reference registry concerns benchmark capabilities and access status; the existing source catalogue remains authoritative for data products. Its explicit `source_id` mappings link existing sources, including capability `artemis` to `artemis-plasma`; an ingested replay alone does not make B005 an executable observational comparison. Candidates without a verified catalogue mapping remain unmapped. Historical fixtures must be pinned; a scheduled run against a mutable source must store a new immutable result rather than silently replace the old one.
- Record input ancestry and shared calibration. An agreement between Moon Trek and a LOLA-based simulation is not an independent elevation validation. SPICE and Horizons may share ephemerides. A model difference is evidence of discrepancy, not by itself an error relative to nature.

## Protocol

1. Define scope, units, frame, time standard, corrections, observation operator, spatial/temporal support and target accuracy before evaluating. Separate model intercomparison, analytical verification, numerical convergence, calibration, held-out observational validation and software regression.
2. Pin code commit, case hash, reference version and raw product hash/URI when available; mark missing metadata explicitly. Never silently substitute missing inputs with zero. Record software environment and dependency versions. Respect redistribution terms and API limits.
3. Compute signed residuals (with appropriate circular/vector metrics), bias, RMSE and worst-case errors only across comparable units/observables; report coverage, missing and failed cases. Compare to uncertainty only with justified uncertainty and covariance. For scalar differences, Var(T-R)=Var(T)+Var(R)-2Cov(T,R). For correlated inputs use J Σ Jᵀ. Estimate numerical error by refinement and model-form discrepancy against held-out observations; do not fold unknown terms into quadrature or call a tolerance an uncertainty. Keep distinct the instrument error, input/parameter, numerical, frame, representativeness and structural model contributions.
4. Refine in a separate commit with a hypothesis and predeclared criterion; fit only calibration data. Freeze validation sets before tuning, keep past reports, check for regressions and report failures, including failed/unavailable references. A missing comparison is indeterminate, not pass. Human review before promoting physically changed models or interpreting results as validated.
5. For a release, report applicability, benchmark coverage, residuals and uncertainty completeness per physical layer. No single score across heterogeneous units. Publish machine-readable results and eventually a public dashboard with explicit statuses.

Methodological reference: [NASA-STD-7009B](https://standards.nasa.gov/standard/nasa/nasa-std-7009), model and simulation credibility; [JCGM publications](https://www.bipm.org/en/committees/jc/jcgm/publications) for measurement uncertainty. This proposal is not a claim of standards compliance.

## Initial cases

| ID | Observable | Reference | Status |
| --- | --- | --- | --- |
| B001 | Sun/Earth azimuth, elevation, angular diameter at Eagle, five epochs | Horizons DE441, high-precision mean-Earth frame | Executable; 30 comparisons, exact raw tables and metadata |
| B002 | Four March 2025 eclipse contacts at Eagle | Horizons apparent observer tables | Executable; 30/60/120 s sampling sensitivity, model root refinement, clock intervention |
| B003 | DEM elevations, seams, slopes | LOLA, Moon Trek, independent stereo/control points | Frame/datum and ancestry matching required |
| B004 | Brightness temperature by footprint, channel and local time | Diviner | Observation operator, full lunation and holdout required |
| B005 | Near-Moon field and plasma time series | ARTEMIS | Coordinate with ingestion; position/time match and held-out interval |
| B006 | Argon number density along spacecraft track | LADEE NMS | Transport and observation operator required |
| B007 | Shadow edges and duration at polar sites | DUST, LROC, CNES if accessible | Exact terrain and illumination conventions required |
| B008 | Apollo 11 reflector aperture-centre layout | NASA JSC AS11-40-5952, retained native scan | Executable conditional planar diagnostic; 16 prospective checks, missingness explicit, accuracy indeterminate |

Registry candidates are not verified executable adapters. When an interface is unavailable, document access limitations or use published cases with exact provenance. Do not invent reference outputs.

## Reproduce the comparison

Use Node 24 (the CI runtime). The benchmark itself is offline and changes no production parameters:

```sh
node benchmarks/run.mjs --case B001
node benchmarks/run.mjs --case B002
node tools/reproduce_frozen_photographic.mjs  # verifies original B008; accuracy stays indeterminate
node tools/reproduce_frozen_photographic.mjs --all  # original mixed suite
node --test tools/check_benchmark*.mjs tools/check_horizons.mjs tools/check_model_contacts.mjs
node --test tools/check_photographic.mjs tools/check_lrrr_audit.mjs tools/check_lrrr_construction.mjs
```

JSON records the source commit, working-tree state, Node version, case/source/model hashes (including the imported historical-state module), exact query manifest, residuals, counts and missingness. Exit codes are 0 for all primary regression criteria passed, 1 for a failed criterion, and 2 for an invalid or indeterminate comparison. The clock experiment has its own counts: the 2030 reference clock is unknown and its six point comparisons remain indeterminate without invalidating the supported production-model comparisons. None of the following tolerances is an uncertainty:

| Check | Contact tolerance | Reference and purpose |
| --- | ---: | --- |
| B002 primary gate | 60 s | Historical predeclared criterion retained from the original baseline; 30 s reference series |
| B002 `published_claim` | 5 s | Separately assesses the tighter documented contact claim against the same 30 s series |
| Production `tools/check_sky.mjs` | 5 s | Enforces the contact claim against the separately acquired one-minute series; peak retains 60 s |

The integration test compares the independent native parsers' contacts at matched 60 s cadence within millisecond rounding. Both captures use the same Horizons solution and are related model evidence, not independent observations. The original baseline's recorded criterion is never retroactively changed.

Existing CI runs all `tools/check_*.mjs`, including the new integration, provenance and mathematical checks. A code commit followed by a report commit makes the saved report identify the exact clean source revision it tested. Later reports must retain their own case and reference hashes, so changing a source is visible.

### Reference acquisition

The immutable [v1 manifest](fixtures/horizons/v1/manifest.json) identifies four raw responses: two five-epoch tables and two 721-row eclipse tables. Both use `CENTER=coord@301`, geodetic coordinates `23.47314,0.67416,0`, `QUANTITIES=4,13,30`, UTC-compatible post-1962 UT labels, Gregorian calendar, AIRLESS apparent corrections and degrees/arcseconds. The actual responses identify API 1.2, DE441 and `MEAN_ME (high precision)`; the response signature, not a documentation-page version, is the recorded version. Decimal increments are reported separately from accuracy.

To acquire another snapshot explicitly, use Python 3.9 or newer and choose a new directory:

```sh
python3 tools/fetch_benchmark_horizons.py --out benchmarks/fixtures/horizons/v2
```

Requests are serial, with a timeout and bounded retries. The command stages all four responses and publishes the directory only after complete validation; it refuses to overwrite an existing snapshot. Each snapshot preserves its query specification, exact producer script, unchanged response bytes, HTTP retrieval metadata and SHA-256 hashes. Acquisition is outside CI. Case files must deliberately point to the new manifest before it affects a benchmark. See the [JPL API documentation](https://ssd-api.jpl.nasa.gov/doc/horizons.html) and [manual](https://ssd.jpl.nasa.gov/horizons/manual.html).

### What the current error budget can say

`uncertainty_budget.diagnostics` contains measured deterministic differences: output resolution, reference-sampling changes, production root refinement, and a time-scale intervention. `standard_uncertainty` and `covariance` retain explicit `null` values where evidence is absent. A small inter-model residual cannot supply the missing physical uncertainty.

The clock intervention uses [frozen IERS UTC–TAI history](fixtures/time/v1/manifest.json), TT−TAI = 32.184 s and the historical 1968–1971 UTC drift. It is local to the benchmark and preserves the reference convention through Astronomy Engine's `AddDays` light-travel calculations. Its applicability ends on 12 December 2026; no future leap seconds are invented. The [clock module](clock.mjs) does not correct UT1, lunar frame differences, observer-dependent aberration, gravitational deflection or limb physics. Horizons quantity 30 is TDB−UTC, which is not identical to TT−UTC.

The first experiment shows mixed improvement under this clock substitution. That result is retained rather than tuning other parameters to force agreement. A future production correction should separately align time standards, lunar frame and apparent-position conventions, then run all disclosed regressions plus a newly frozen validation set.

## Apollo 11 photographic diagnostic

[Interactive comparison](../docs/apollo11-photographic.html) · [Protocol and pre-result amendment](../docs/apollo11-photographic-protocol.md) · [B008 case](cases/B008.json) · [Retained result](results/2026-12-12-apollo11-photo.json). This retained diagnostic uses its original v1 production model. The live explorer now uses the separately documented [construction revision v2](../docs/apollo11-lrrr-construction-v2.md), which has not been evaluated by B008. Three visible panel corners and one separate aperture centre register the uncalibrated photograph; sixteen fixed check IDs are excluded from that fit. Missing points stay missing. Pixel residuals do not establish absolute size, deployed attitude or independent physical accuracy.

The default suite includes B008. Its original operator still rejects any changed whole-file production hash, including later TV/PSEP and reflector construction revisions; run the explicit B001/B002 cases for current model comparisons. The archived replay command requires full Git history, reconstructs B008’s exact original source, and reproduces its complete retained case result. The original source, images, annotations, operator, protocol and result remain unchanged. At the original source checkout the direct default/B008 commands remain valid and return **exit code 2** for indeterminate accuracy.

Verification contract **2.0.0** preserves the former complete reflector-equality assertion as historical evidence. It authenticates `fb883a534f903869f113ea57c20d6b01b0338e4c`, then compares that checkpoint’s full specification, mesh/material/transform buffers and all 100 extracted centres against B008 v1 on flat and uneven ground. The output must match the [retained v1 correspondence receipt](../data/models/apollo11-equipment/lrrr-v1-correspondence.json). Its former “live” wording refers to that historical checkpoint. The replay’s **exit code 0** means exact archival reproduction and historical software correspondence succeeded; the scientific result remains **indeterminate**. It does not validate revised live geometry.

The separate [v2 construction checks](../tools/check_lrrr_construction.mjs) test the current mouths, recessed optical faces, declared unchanged layout and attitude, covered structure, and terrain/support connections. They do not execute a new photographic comparison or explain B008’s residuals. `tools/check_photographic.mjs` continues to check numerical construction, source integrity, archived-v1 geometry extraction and scientific-status semantics using authenticated original code. `tools/check_lrrr_audit.mjs` likewise executes its historical audit’s pinned constructor instead of skipping correspondence after a model revision. `tools/check_benchmarks.mjs` explicitly requests B001/B002 to preserve their original 34-comparison contract. Passing these software gates supplies no new photographic accuracy verdict.

## Interface for the live-data workstream

The current boundary is `loadHorizonsSnapshot(manifestPath)`: it supplies a manifest, query specification, strictly parsed rows and verified hashes. A reference row contains `epoch_utc`, `azimuth_deg`, `elevation_deg`, `diameter_arcsec`, `tdb_minus_utc_s` and quality/visibility flags. Those fields describe a computed reference model, not an instrument observation. The [loader](horizons.mjs) validates the request, observer, units, conventions, coverage and source integrity before comparisons run.

The [ingestion contract](../docs/observation-streams.md) and [historical coordination record](HANDOFF.md#coordination-with-pr-3) describe the two native acquisitions. The one-minute response lacks quantity 30 and uses a different calendar/timestamp layout, so it remains in `data/validation/` under its own parser; the strict benchmark loader continues to read the unchanged v1 snapshot. Ingestion owns acquisition/freshness/quality; benchmarking owns observable matching, calibration-versus-validation roles, residuals, uncertainty accounting and candidate-model regression. Extend the shared FAIR records and source mappings when adding new comparisons.
