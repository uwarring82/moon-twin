# Combined science integration handoff

12 December 2026 · Prepared by ChatGPT at the repository owner's request.

## Scope and preserved contributions

The owner requested a new coherent `main` containing both scientific
contributions, with the issues and pull requests reconciled. This integration
preserves both branches' commit histories and combines their maintained records.

| Starting point | Pinned revision |
| --- | --- |
| Previous `main` | `97f15de4fd109d5d05dc1b2e3bd2e538517e3a9b` |
| [PR #2: Lunar Model Observatory](https://github.com/uwarring82/moon-twin/pull/2) | `bb780729a797519055699b0b1fa3591c27119e29` |
| [PR #3: FAIR and observations](https://github.com/uwarring82/moon-twin/pull/3) | `a5f2c7db1904747872d2491565287099d97e017d` |

The original [benchmark handoff](../../benchmarks/HANDOFF.md),
[observation handoff](2026-12-12-science-fair-observations.md),
[benchmark baseline](../../benchmarks/results/2026-12-12-baseline.json),
provider captures and acquisition-script snapshots remain historical evidence.
Their recorded hashes refer to the revisions that produced them, not to the
current implementation. No original benchmark result was rewritten.

## Integration decisions

1. **One provenance layer.** The metadata generator covers `benchmarks/` in
   distribution discovery, scientific input selection and native-manifest
   discovery. It maps computed Horizons frames, units, query epochs, retrieval
   times and the IERS clock source without forcing reference models into the
   observation-only schema. Report lineage retains the frozen reference and
   clock products; historical report hashes are not treated as current-file
   declarations. The generated source, inventory, assumption and RO-Crate
   records are regenerated together.
2. **Both reference acquisitions survive.** The original one-minute Horizons
   capture and the benchmark 30-second capture retain their native bytes,
   hashes, layouts and parsers. A cross-capture test compares their matched
   one-minute contact estimates with a 1 ms allowance for timestamp rounding.
   They use the same reference model and are not independent observations.
3. **Criteria remain explicit.** Production enforces a 5 s contact regression
   for the archived March 2025 event and 60 s for its sampled peak. B002 retains
   its historical 60 s primary criterion and separately reports 5 s agreement.
   No tolerance or old baseline was silently changed.
4. **Executed dependencies are covered.** The benchmark now hashes the new
   `explorer/history.mjs` dependency. Its clock-test negative control also
   supplies the finite numeric UTC value required by the history resolver,
   while retaining the intentionally uncorrected `AddDays` behavior under test.
5. **Contracts are connected.** Benchmark capability identifiers map to the
   maintained source catalogue, including `artemis` → `artemis-plasma`.
   The [validation plan](../../data/validation/plan.json) includes the benchmark
   cases, production contact checks and observation-context evidence. Available
   ingestion does not upgrade a candidate physical benchmark to validated.
6. **Current documentation is unambiguous.** README, assumptions, FAIR guidance
   and the root handoff describe the combined state. The earlier handoffs retain
   their historical branch status and are identified as dated checkpoints.

The integration adds no ad hoc clock correction or new surface calibration.
The model-observatory's isolated clock experiment remains diagnostic. Native
benchmark fixtures are exempt from Git line-ending conversion. The original
author identity, explicit missing metadata and deferred DOI decision survive.

## Verified source checkpoint

The clean executed source is [`cdb27c1e306052b4b72067045f195a36a8aeb985`](https://github.com/uwarring82/moon-twin/commit/cdb27c1e306052b4b72067045f195a36a8aeb985).
The [combined result](../../benchmarks/results/2026-12-12-combined.md) and
[JSON report](../../benchmarks/results/2026-12-12-combined.json) record 34 passing
primary comparisons with unchanged actual values/residuals/statuses, 21 hashed
inputs, and six explicitly indeterminate future-clock point comparisons.
The original baseline is preserved separately.

Local verification passed **103 tests**: 13 foundation Python, 20 observation
Python, 8 metadata Python and 62 Node tests. Native replay, FAIR integrity,
film/transcript checks and exact staged-archive verification passed. Browser
verification is provided by GitHub Actions because the local Chromium launcher
has no installed binary; the integration must pass that gate before merge.

### Browser-review follow-up

The first integration CI run passed, but inspecting its retained image exposed
a capture race: viewport resizing cleared the canvas before its next render.
The browser check now waits for animation frames after resizing and rejects a
uniform central canvas crop. Its review capture reloads the declared eclipse
epoch so the documented display adaptation starts at that epoch, rather than
capturing the transient immediately after a daylight jump. The exposure and
eclipse models are unchanged. The argon readout also shows the numerical value
and unit once; its quantity label and the adjacent modeled-surface explanation
retain the scientific qualification without squeezing the label into a narrow
column. The final browser CI must pass these checks before main is advanced.

## Verification and reproduction

Run the combined suite from the repository root with Python 3.9+ and Node 24:

```sh
python3 -B tools/check.py
python3 -B tools/check_observations.py
python3 -B tools/check_metadata.py
python3 -B tools/fetch_observations.py --check
node --test tools/check_*.mjs
python3 -B tools/check_fair.py
python3 -B tours/build_transcripts.py --check
python3 -B tools/check_publication.py
git diff --check
```

The publication check requires `ffprobe`. Browser verification uses Chrome or
Chromium, a running static server and `node tools/smoke_browser.mjs URL`; set
`CHROME_BIN` for another executable path. It exercises rendering, touchdown and
rewind, Sandbox isolation, dated observations, byte-exact evidence export,
back/forward recovery and a simulated upstream outage. CI runs this against
the archived publication tree. Scientific accuracy and operational service
availability are not inferred from that fixture-based browser test.

Generate a benchmark report from a **clean committed source tree**, redirecting
outside the checkout so the output itself does not change the recorded state:

```sh
node benchmarks/run.mjs > /tmp/moon-twin-combined.json
node benchmarks/run.mjs --case B002 > /tmp/moon-twin-combined-b002.json
```

Commit the report in a subsequent change. After all source, documentation and
report changes, regenerate metadata with `python3 -B tools/build_metadata.py`.
Verify the exact staged archive with the FAIR and native-byte checks before
pushing. The [publication workflow](../../.github/workflows/publish.yml)
includes the new focused metadata-integration tests.

## Issue status and next work

[Issue #1](https://github.com/uwarring82/moon-twin/issues/1) remains the scientific
roadmap. The first provenance, observation-clock, artifact-state and benchmark
stage is integrated. The broader research checkboxes are intentionally not
closed merely because the implementation branches have been combined.

| Next increment | Evidence required |
| --- | --- |
| Geometry, frames and clocks | Matched SPICE/Horizons observer, lunar frame, time and apparent-position conventions; additional reserved epochs/events and sites; shared ancestry declared |
| Lunar plasma inference | Matched trajectories and particle measurements, propagation delay and wake/magnetotail assumptions, separate calibration and held-out intervals |
| Thermal and exosphere calibration | Instrument-specific Diviner radiance and LADEE trajectory-density operators, source uncertainty, residuals on held-out products |
| Historical scene and terrain | Registered Apollo/LROC images, artifact geometry/deployment bounds, control points, datum and DEM seam residuals |
| Archival release | Owner's licence/version/DOI decision, actual preservation record and consistent CFF/RO-Crate release metadata |

The current 34 primary comparisons cover five sky epochs and one eclipse at
Eagle. They are ephemeris intercomparisons. Physical uncertainty contributions
and covariance remain unquantified, and current upstream measurements remain
spacecraft context rather than calibrated lunar-surface conditions.
