# Lunar Model Observatory — design record v0.1 (2026-12-12)

Status: proposal plus first offline executable model-intercomparison case. Moon Twin remains the simulation; the observatory is its independent assessment layer. External institutional models are benchmark counterparts, not presumed collaborators or ground truth. No claim is made that other teams avoid intercomparison.

## Architecture and coordination
- Issue [#1](https://github.com/uwarring82/moon-twin/issues/1) owns live/archival feed ingestion, freshness, provenance, source IDs, normalized units and state selection. This branch does not fetch live feeds, modify production UI, duplicate ingestion or change physical parameters. It consumes immutable snapshots and their metadata once the parallel implementation is available.
- Proposed integration boundary (not a competing schema): read-only reference adapter accepts a case with observable, epoch/interval, location/footprint, frame, units and requested source/version. It returns value(s), evidence type, uncertainty/covariance or explicit unknown, product/observation IDs, query, source hash, quality flags, timestamps and processing version. Map this to the ingestion team's existing schema rather than forcing a second registry for observations. Keep Now, replay and sandbox distinct.
- Reference registry here concerns benchmark capabilities and access status; the existing source catalogue remains authoritative for data products. Link stable IDs, do not overwrite source records. Historical fixtures must be pinned; a scheduled run against a mutable source must store a new immutable result rather than silently replace the old one.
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
| B001 | Apollo 11 azimuth, elevation, angular diameter during March 2025 eclipse | Horizons | Executable legacy fixture; model comparison, not independent validation |
| B002 | Eclipse contact times across sites and epochs | Horizons / SPICE | Raw series and interpolation uncertainty to archive |
| B003 | DEM elevations, seams, slopes | LOLA, Moon Trek, independent stereo/control points | Frame/datum and ancestry matching required |
| B004 | Brightness temperature by footprint, channel and local time | Diviner | Observation operator, full lunation and holdout required |
| B005 | Near-Moon field and plasma time series | ARTEMIS | Coordinate with ingestion; position/time match and held-out interval |
| B006 | Argon number density along spacecraft track | LADEE NMS | Transport and observation operator required |
| B007 | Shadow edges and duration at polar sites | DUST, LROC, CNES if accessible | Exact terrain and illumination conventions required |

Registry candidates are not verified executable adapters. When an interface is unavailable, document access limitations or use published cases with exact provenance. Do not invent reference outputs.

## First implementation
Run from the checkout root:
```sh
node benchmarks/run.mjs
node --test tools/check_benchmarks.mjs
```
The report is JSON on stdout (redirect to a file outside the checkout if desired); exit 1 if any regression tolerance fails. Existing CI glob runs the tests without a workflow edit. B001 reuses the already published point values in tools/check_sky.mjs. No raw point response or independent new experiment is claimed; the uncertainty budget is intentionally null and the classification is legacy regression, not holdout. The report hashes the fixture, relevant model files and registry; Git commit and Node version are recorded. The next step is independently retrieving exact-epoch Horizons tables with metadata and checksums, recording frame and numerical discrepancy, then adding independent sites/times reserved from calibration. No scientific assumptions have been changed by this branch.
