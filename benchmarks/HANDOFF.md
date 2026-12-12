# Session handoff — Lunar Model Observatory

12 December 2026 · Prepared by ChatGPT for the repository owner.

## Start here

Continue on **`science/model-observatory-v0.1`**, [PR #2](https://github.com/uwarring82/moon-twin/pull/2). The session implemented reproducible model comparisons and error-budget diagnostics. The production renderer and physics were not changed by this workstream. PR #2 is ready for review; it has not been merged into `main`.

The parallel ingestion work is now available in **`science/fair-observation-foundation`**, [PR #3](https://github.com/uwarring82/moon-twin/pull/3). Its published interface and coordination reply arrived after our first implementation report. Read the [reply on issue #1](https://github.com/uwarring82/moon-twin/issues/1#issuecomment-7650630190) before combining work. Direct cross-conversation messaging was unavailable; issue #1 and the PRs are the shared record. Integration between the branches has **not** been performed.

The owner's direction is to use other lunar models as benchmark counterparts and establish a reproducible feedback loop: compare, diagnose, propose a controlled correction, check regressions and report an honest error budget. Institutional collaboration is not a prerequisite. Agreement between models is not ground truth or proof of independence. This first increment implements NASA/JPL comparisons; other institutions and physical layers remain candidates.

### Revisions and evidence

| Record | Pinned revision or link | Meaning |
| --- | --- | --- |
| Original base | `97f15de4fd109d5d05dc1b2e3bd2e538517e3a9b` | Base of the two published workstreams when checked |
| Initial design | `4d8fdd616355ab3f93605970c809df96ed096a40` | Design record, candidate registry and six legacy regression values |
| Reproducible implementation | `8db0a501ef54737e6aa9da6977891b2b74e902dc` | Clean source revision used to generate the saved baseline |
| Baseline/report commit | `316839a8794331cb0c8f96eb26127e5a0987a336` | Adds the machine-readable result and its FAIR metadata |
| Benchmark CI | [Run 48967733683](https://github.com/uwarring82/moon-twin/actions/runs/48967733683) | Passed on the baseline/report commit, including Chromium |
| Ingestion revision inspected for coordination | `806279e59009c098cdc61b41dea215cd44d3654b` | PR #3; [its CI passed](https://github.com/uwarring82/moon-twin/actions/runs/48967874049) |

These are historical checkpoints, not assumptions about future branch heads. Recheck both PRs and their heads before further work. The baseline intentionally names the preceding source commit rather than its own report commit; its 20 recorded input hashes match the delivered source files. Preserve the baseline as evidence when making later changes.

## What this session delivered

| Component | Entry points | Completed behavior |
| --- | --- | --- |
| Design and reference capabilities | [README](README.md), [reference registry](references.json) | Comparison protocol, evidence classes, ancestry, access status and ingestion boundary |
| Sky benchmark B001 | [Case](cases/B001.json), [runner](run.mjs) | 30 Sun/Earth azimuth, elevation and diameter comparisons at five fixed epochs at Eagle |
| Eclipse benchmark B002 | [Case](cases/B002.json), [metrics](metrics.mjs), [model refinement](model-contacts.mjs) | Four March 2025 circular-disk contacts; 30/60/120 s reference sampling and refined production roots |
| JPL reference archive | [Manifest](fixtures/horizons/v1/manifest.json), [loader](horizons.mjs), [acquisition command](../tools/fetch_benchmark_horizons.py) | Four unchanged responses, exact requests and producer, headers, retrieval metadata, checksums and strict offline validation |
| Clock experiment | [Adapter](clock.mjs), [IERS manifest](fixtures/time/v1/manifest.json) | Frozen historical TT−UTC conversion and an isolated substitution in the benchmark |
| Results | [Scientific interpretation](results/2026-12-12-baseline.md), [JSON baseline](results/2026-12-12-baseline.json) | Signed residuals, comparable summary statistics, coverage, diagnostics and explicit unknown physical uncertainties |
| Scientific and FAIR documentation | [Assumptions register](../docs/assumptions.html#sky), [Solar System notes](../docs/solar-system.md), [RO-Crate](../ro-crate-metadata.json) | Values, conventions, limitations, implementation links and discoverable source/report records |

B001 includes two previously tested epochs and three dates selected before this comparison. All five are now disclosed; do not describe them as future held-out validation. B002 covers one eclipse at one fixed site. The archived JPL responses identify DE441 and `MEAN_ME (high precision)` orientation, and actually return API signature 1.2. Preserve returned metadata instead of substituting a documentation-page version.

The archive contains 1,452 rows: two five-epoch tables and two 721-row eclipse tables. Retrieval is a manual, bounded, serial operation. Comparison and CI use the frozen files offline. The acquisition command refuses to overwrite a snapshot and preserves the exact producer script alongside each acquisition. The older v1 producer is evidence; use the current command for a new snapshot.

## Findings to carry forward

All **34 primary comparisons passed the inherited tolerances**. Largest absolute residuals across the five epochs were 0.004190° in azimuth, 0.001921° in elevation and 0.74221 arcsec in angular diameter. The four production contact residuals, in order, were **−2.679, −3.393, −2.403 and −2.394 s**. Residual always means Moon Twin minus reference; azimuth uses the shortest signed angular difference. See the [full baseline](results/2026-12-12-baseline.md) for per-body values and conditions.

| Diagnostic | Largest absolute difference | What it establishes |
| --- | ---: | --- |
| Reference 60 s subsample versus 30 s | 0.0222 s | Sensitivity to reference sampling |
| Reference 120 s subsample versus 30 s | 0.0671 s | Sensitivity to reference sampling |
| Refined production roots versus rounded contacts | 0.2971 s | Numerical search/rounding contribution |
| Reference-clock versus production-clock refined roots | 5.3815 s | Sensitivity to the isolated time conversion |

At the March 2025 point, the shipped TT−UTC approximation is **74.564269 s**, versus the frozen civil-time convention **69.184 s**: a **+5.380269 s** discrepancy. Replacing it improves some directional comparisons and worsens others. For the Sun, April 2024 improves from 3.581 to 1.672 arcsec, while March 2025 worsens from 7.612 to 9.737 arcsec. Compensation between approximations is a plausible interpretation, not an attribution already demonstrated. No production clock correction was applied.

Physical ephemeris uncertainty, observer-location uncertainty, lunar-frame discrepancy, apparent-position corrections, limb physics, representativeness and covariance remain unquantified. Sampling differences and solver brackets are not standard uncertainties. Keep those unknowns explicit; do not combine them into an apparent total uncertainty or infer a confidence interval from inter-model agreement.

### Implementation details that matter scientifically

- **The clock adapter is deliberately local.** Assigning `AstroTime.tt` alone is insufficient: Astronomy Engine's `AddDays` otherwise reconstructs the default polynomial clock during light-travel calculation. The adapter shadows that method on individual instances. Preserve this behavior if refactoring; [clock tests](../tools/check_benchmark_clock.mjs) check that the intervention reaches retarded epochs without changing production state.
- **Apollo-era UTC needs drift.** The frozen time table includes the pre-1972 convention. A modern generic leap-seconds kernel alone does not encode that historical drift. TT−TAI is 32.184 s; Horizons quantity 30 is TDB−UTC, not TT−UTC. [Frozen source and normalization](fixtures/time/v1/manifest.json).
- **Clock applicability is bounded.** The diagnostic covers 1968-02-01 through 2026-12-12 00:00 UTC. Unsupported leap-second labels and future conversion remain unavailable. Six 2030 clock-experiment point comparisons are indeterminate; the separate primary model comparisons still run under the archived Horizons future-time assumption.
- **Observer coordinates do not establish frame identity.** The production IAU lunar rotation and Horizons high-precision mean-Earth frame are not yet matched. Apparent-position corrections also differ. Correct these as explicit components, with fixed conventions and additional reserved cases.
- **A circular-disk reference is a specified model.** The contact calculation excludes atmospheric and irregular-limb timing effects. Its agreement cannot validate an observed eclipse light curve or the thermal response.
- **Do not broaden coverage by relabeling cases.** The current production adapter is fixed to Eagle. Another lunar site needs an actual observer adapter and matched reference frame, not only different JSON coordinates.

## Reproduce and inspect

From a checkout of the benchmarking branch, use Node 24 and Python 3.9 or newer. No reference-network access is needed for these commands:

```sh
node benchmarks/run.mjs > /tmp/moon-benchmark.json
node benchmarks/run.mjs --case B002
node --test tools/check_benchmark*.mjs tools/check_horizons.mjs tools/check_model_contacts.mjs
python3 -B tools/check.py
node --test tools/check_*.mjs
python3 -B tools/check_fair.py
```

The report records the executed commit and working-tree state. Redirect outside the checkout to avoid making a report appear to come from a dirty working tree merely because its output is untracked. Primary CLI exit status is 0 for pass, 1 for failed tolerance and 2 for invalid/indeterminate comparison. Clock-ablation counts and the five-second published contact claim are separately reported; they do not silently change the primary gate.

At the recorded benchmark checkpoint, **45 Node tests passed**, including **29 benchmark-related tests**, plus **13 foundation Python tests**. FAIR checks verified 38 research metadata links and 38 asset records. Transcript, film/publication and whitespace checks passed. CI also assembled the site and passed Chromium checks. For the full release gate, follow `.github/workflows/publish.yml`; publication checks need `ffprobe`, and the browser check needs Chrome against a running site. PR #3's source/interface and successful CI status were inspected for this handoff; its 64-test suite and browser artifact were not independently rerun/inspected by this workstream. Compute the combined suite after integration rather than adding the two branches' counts, which overlap.

To deliberately refresh JPL evidence, choose a new snapshot directory:

```sh
python3 tools/fetch_benchmark_horizons.py --out benchmarks/fixtures/horizons/v2
```

A new acquisition does not replace v1 or automatically select itself for a case. Change the case manifest deliberately, compare provenance/conventions, and save a new result from a clean code revision. Keep both versions. No DOI was minted or reserved by this session.

## Coordination with PR #3

The live-data workstream has acknowledged our clock finding and published its interface. Its [service catalogue](https://github.com/uwarring82/moon-twin/blob/806279e59009c098cdc61b41dea215cd44d3654b/data/environment/streams.json), [observation manifest schema](https://github.com/uwarring82/moon-twin/blob/806279e59009c098cdc61b41dea215cd44d3654b/data/environment/schemas/observation-manifest.schema.json) and [FAIR contract](https://github.com/uwarring82/moon-twin/blob/806279e59009c098cdc61b41dea215cd44d3654b/docs/fair.md) are the next integration inputs. Its [handoff](https://github.com/uwarring82/moon-twin/blob/806279e59009c098cdc61b41dea215cd44d3654b/HANDOFF.md) covers the observation UI, metadata and its broader scientific work.

Our `loadHorizonsSnapshot(manifestPath)` returns a manifest, query specification, parsed reference rows and verified hashes. Its normalized row has UTC epoch, azimuth/elevation in degrees, diameter in arcseconds, TDB−UTC in seconds and visibility flags. This is a computed-reference adapter. PR #3's observation schema is intentionally narrower: its kinds are `observed-upstream` and `observed-spacecraft`, its allowed units concern plasma/field/position, its frame is GSE or null, and additional fields are rejected. It does not currently admit model-reference evidence or general covariance. Reuse common provenance through an adapter or a deliberately versioned contract; do not force Horizons records into the observation schema or weaken validation silently. Keep acquisition/freshness/source quality with the ingestion workstream and comparison roles/residuals/error budgets with the benchmark workstream.

Important integration decisions:

1. **Preserve both reference acquisitions.** PR #3 has separately acquired one-minute Horizons tables in `data/validation/horizons-eclipse.json`; B002 has a 30 s series and derived coarser subsamples. A read-only audit during this handoff verified PR #3's raw hashes and found that all 361 shared epochs per body have exactly equal parsed azimuth, elevation and diameter values to every second row of our 721-row tables. Its extracted contacts agree with our 60 s subsample results. These are separate acquisitions of a related reference model, not independent observations. The raw formats still differ: PR #3 lacks Q30, has minute-only timestamps and uses the mixed-calendar setting; our parser requires its declared Q4/Q13/Q30, fractional-second and Gregorian layout. Preserve each native capture and use an explicit adapter with unavailable fields marked missing; do not rewrite raw files or assume either parser can ingest the other response unchanged. [PR #3 manifest](https://github.com/uwarring82/moon-twin/blob/806279e59009c098cdc61b41dea215cd44d3654b/data/validation/horizons-eclipse.json) · [Its extraction code](https://github.com/uwarring82/moon-twin/blob/806279e59009c098cdc61b41dea215cd44d3654b/tools/horizons_reference.mjs).
2. **Reconcile the contact criteria visibly.** PR #3 enforces a 5 s contact regression in `tools/check_sky.mjs`, with 60 s retained for peak. Our recorded B002 uses its predeclared 60 s primary gate and separately reports the historical 5 s claim. Preserve that baseline and retain the stricter production test during integration. Update future documentation to call B002's inherited gate historical at the baseline revision, rather than describing it as the then-current production test. A future benchmark criterion change should be versioned and recorded with a new result; do not retroactively label the old gate as 5 s.
3. **Integrate all FAIR discovery paths.** PR #3's [metadata generator](https://github.com/uwarring82/moon-twin/blob/806279e59009c098cdc61b41dea215cd44d3654b/tools/build_metadata.py) needs more than `benchmarks` in `PROJECT_DIRS`: `inventory_export` currently selects paths under `data/` or asset records, and `manifest_records` scans JSON manifests only under `data/`. Extend those discovery paths deliberately for benchmark scientific inputs/results, and explicitly map `retrieved_at_utc`, nested `metadata.center_rotation`, query-spec epochs/intervals and units. Preserve the parent manifest's `source_id: horizons`, IERS `.history` as `text/plain`, and the report-to-JPL/IERS `isBasedOn` relationships. Otherwise files may enter the crate while their input/source lineage remains absent from the inventory. Preserve the ingestion branch's verified author metadata, extend maintained records, regenerate exports and check hashes. Do not resolve generated metadata by choosing one branch's file wholesale. Keep capability ID `artemis` linked to the published source ID `artemis-plasma` through an explicit mapping instead of renaming the source catalogue.
4. **Resolve actual shared files and retain the scientific records.** Before this handoff, the published PRs overlap in `README.md`, `docs/assumptions.html` and `ro-crate-metadata.json`; this handoff also edits `HANDOFF.md`, which PR #3 changes. Combine the index/assumption additions, regenerate metadata and retain both handoff records. The benchmark's reuse and Solar System notes should remain discoverable alongside PR #3's new FAIR/observation documents. Recompute the overlap after any branch update. Keep issue #1 open for its remaining observation operators and validation roadmap.
5. **Preserve observation evidence semantics.** Resolve `raw_path` relative to the containing manifest. For gzip records, retain the original/uncompressed `sha256` and compressed `stored_sha256`. Carry `sample.time`, quantity/unit, native frame, source, quality and `coverage.end_exclusive`; retain ARTEMIS's unknown exact retrieval time alongside its known retrieval date. NOAA `active: true` does not mean good measurement quality. A service ID such as `noaa-swpc-rtsw` is not an immutable snapshot ID: pin manifest bytes/hash, raw hashes, transform hash and code revision before benchmark use.
6. **Expand the executed-source hash coverage.** PR #3's `explorer/ephemeris.mjs` imports `explorer/history.mjs`. Add that dependency to the combined benchmark report provenance. Retain the clock adapter's numeric `valueOf`, because history state requires a finite UTC value. Generate a new combined report while keeping the original baseline unchanged.

## Recommended next work, in order

### 1. Prepare and validate the combined branches

Inspect the latest heads and overlapping changes on an integration branch. Carry both immutable captures and handoffs, align the read-only adapter contract, resolve the threshold distinction and regenerate FAIR metadata. Run both workstreams' tests and the existing publication/browser gate. Produce a new combined report identifying its source commit. The acceptance condition is that provenance, historical replay and explicit unknowns survive, and every changed result is explained. Review and merge remain separate from this documentation task.

### 2. Add a matched SPICE reference calculation

Pin the SPICE runtime, kernels, kernel hashes and their provenance. State the time standard, lunar frame realization, observer geometry, aberration/light-time/deflection settings and disk radii before comparing. Match or explicitly diagnose these conventions against Horizons. Treat shared DE ancestry as correlation, not an independent vote. Preserve B001/B002 and reserve additional dates/events before tuning; a new site requires a real site-aware production adapter. Acceptance means reproducible, convention-matched residuals with component attribution, not merely another green score.

### 3. Isolate candidate corrections and quantify their scope

Compare clock-only, frame-only and observer-correction changes with other inputs held fixed, then their combined result. Keep mixed or worsening results. Use the same numerical refinement on both candidate and baseline. Promote a production correction only when its physics, applicability and regressions are understood, with the corresponding assumptions-register update required by `AGENTS.md`. Do not fit on the intended validation set.

### 4. Extend to one observational layer

Choose a case with a tractable observation operator and sufficient metadata. Diviner comparison must match footprint, band, viewing/local-time geometry and brightness-temperature interpretation. LADEE number density along a spacecraft track requires transport before comparison to a surface pressure or column. ARTEMIS/NOAA measurements need their location, native frame and time support; upstream context is not a calibrated lunar surface state. Freeze calibration and held-out intervals separately, carry quality flags, and report missing uncertainty/covariance. The [PR #3 validation plan](https://github.com/uwarring82/moon-twin/blob/806279e59009c098cdc61b41dea215cd44d3654b/data/validation/plan.json) is the existing roadmap to extend.

## Remaining boundaries

Only Horizons has executable institutional model comparisons here. SPICE, Moon Trek, DUST/CMS, CNES, European digital-twin projects and other registry entries have different access and capability states; candidate entries are not completed integrations. A broader institutional comparison is still needed. This work does not establish that Moon Twin is more accurate or comprehensive than agency models, nor that other teams avoid direct comparison.

The delivered loop measures model discrepancies and numerical sensitivities; a complete simulation error budget and independent physical validation remain open. The next session should start from the pinned evidence and coordination records above, not from assumptions about what the other session implemented.
