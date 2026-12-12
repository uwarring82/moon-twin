# Session handoff: scientific review, FAIR evidence and observations

**Date:** 12 December 2026. **Prepared by:** ChatGPT at Ulrich Warring's request.

## 1. Scope and repository state

The session reviewed Moon Twin's scientific claims and implementation, recorded findings in [issue #1](https://github.com/uwarring82/moon-twin/issues/1), and implemented the first corrections and observation/provenance foundation after the owner's approval. This is a partial implementation of the scientific roadmap. Calibrated lunar temperature, exosphere and plasma predictions remain future work.

| Record | State at handoff |
| --- | --- |
| Implementation | [PR #3](https://github.com/uwarring82/moon-twin/pull/3), branch `science/fair-observation-foundation`, open and ready for review |
| Tested implementation | Commit `806279e59009c098cdc61b41dea215cd44d3654b`; [successful CI run](https://github.com/uwarring82/moon-twin/actions/runs/48967874049) |
| Common starting point | Main at `97f15de4fd109d5d05dc1b2e3bd2e538517e3a9b`; this session has not merged or deployed either workstream |
| Parallel model comparisons | [PR #2](https://github.com/uwarring82/moon-twin/pull/2), branch `science/model-observatory-v0.1`, open and ready for review; inspected head `316839a8794331cb0c8f96eb26127e5a0987a336` |
| Coordination | [Observation interface handoff on issue #1](https://github.com/uwarring82/moon-twin/issues/1#issuecomment-7650630190) and [integration note on PR #2](https://github.com/uwarring82/moon-twin/pull/2#issuecomment-7650635823) |

This document is a subsequent documentation update. The test counts and inventory counts below describe the pinned implementation, not every future branch head. Check the current PR head and its Actions result before merging. Changes to the handoff itself require regenerated provenance because the documentation is part of the distributed research object.

## 2. Completed work and where it lives

| Area | Implemented behaviour | Maintainer entry points |
| --- | --- | --- |
| FAIR and citation | Deterministic source, assumption and input catalogues; schemas; checksums; linked RO-Crate; explicit missing metadata; verified author identity | [FAIR contract](../fair.md), [generator](../../tools/build_metadata.py), [checker](../../tools/check_fair.py), [project record](../../data/metadata/project.json), [CFF](../../CITATION.cff) |
| Public observations | NOAA RTSW magnetic/plasma capture, quality and age handling, exact raw responses, atomic last-good promotion, bounded failure policy | [Stream catalogue](../../data/environment/streams.json), [observation contract](../../data/environment/schemas/observation-manifest.schema.json), [capture tool](../../tools/fetch_observations.py), [product guide](../observation-streams.md) |
| Viewer evidence | Now, Historical replay and Sandbox; dated readouts; browser evidence download including the exact adapter bytes that executed; refresh recovery after back/forward caching | [Mode policy](../../explorer/observation-mode.mjs), [adapter](../../explorer/observations.mjs), [loader](../../explorer/observation-loader.mjs), [panel](../../explorer/observations-panel.js), [clock](../../explorer/observation.js) |
| Historical reconstruction | Sourced touchdown/ascent intervals; explicit unknown PSEP/LRRR deployment and position; attached ascent-stage geometry limitation; later imagery labelled and optional in replay | [Artifact registry](../../data/missions/artifacts.json), [state resolver](../../explorer/history.mjs), [scientific notes](../scientific-validation.md) |
| Sandbox isolation | Visitor deformation, dust, collision ground and depth masking are disabled outside Sandbox; experimental state resumes without advancing while paused | [Tracks](../../explorer/tracks.js), [soil mesh](../../explorer/soil-mesh.js), [state test](../../tools/check_modes.mjs) |
| Solar geometry | Joint Earth/terrain occultation area; separate geometric contacts and horizon visibility; retained independent Horizons comparison | [Ephemeris](../../explorer/ephemeris.mjs), [reference calculation](../../tools/horizons_reference.mjs), [raw-reference manifest](../../data/validation/horizons-eclipse.json) |
| Physical interpretation | Equivalent argon momentum flux labelled as modeled; thermal timestep/warm-up diagnostics; numerical convergence separated from observational accuracy | [Soil model](../../explorer/soil.mjs), [assumptions](../assumptions.html), [validation plan](../../data/validation/plan.json) |
| Verification and operations | Expanded tests, byte-exact replay, actual Chromium checks, retained CI screenshot, separate bounded daily source-service check | [Publication workflow](../../.github/workflows/publish.yml), [service workflow](../../.github/workflows/observations.yml), [browser test](../../tools/smoke_browser.mjs) |

At the tested implementation the exports contained **336 distinct source URLs, 72 bundled scientific/asset input records and 42 assumption entries**, plus nine typed body parameters. URL indexing is not independent source vetting. External source-content readability and reuse rights remain unverified where the maintained records provide no evidence; `null` carries a reason. The source metadata is machine-readable, while some underlying publications may remain scanned or otherwise unavailable to software.

The author metadata uses **Ulrich Warring**, **ORCID 0000-0001-8081-9718**, **ulrich.warring@physik.uni-freiburg.de**, Physikalisches Institut, University of Freiburg. The identity evidence is retained in the project record. **DOI registration is deferred**. No DOI was minted or reserved, and no blanket licence was assigned to code, prose or third-party assets.

## 3. Observation contract and operating boundaries

The [frozen NOAA capture](../../data/environment/live/manifest.json) was retrieved at **2026-12-12T10:55:04Z**. It is reproducibility evidence, not a perpetually current feed. Its raw files retain the complete received responses, including inactive spacecraft; the normalized UI window retains two hours. Both compressed and uncompressed bytes have hashes. The adapter records spacecraft identity per sample, independent magnetic/plasma clocks, units, frame, native flags, missing uncertainty, exact request, retrieval time and transformation hash.

The [ARTEMIS replay](../../data/environment/replay-artemis.json) is restricted to **2025-03-14T06:58:00Z ≤ UTC < 07:00:00Z**, with 28 field samples and two position samples. The original source records a retrieval date only; the manifest does not invent a time of day. No plasma particle distribution is bundled in this fixture.

Preserve these semantics when extending the adapters:

- `active` identifies the provider-selected source; it is separate from measurement quality. Nonzero flags and missing flags remain distinguishable. Missing values and uncertainties are never converted to zero.
- Selection uses the latest actual sample at or before scene UTC, with declared gap/age limits. A newer unusable sample is not silently replaced by an older good one. No interpolation or L1-to-Moon propagation is applied.
- An invalid, stale, future or regressed capture cannot replace the last successful manifest. Failure status is separate, and the retained observation continues to age.
- The browser's five-minute refresh occurs in Now while the page is open. The daily workflow is a service check with seven-day artifact retention; it is neither a persistent scientific archive nor a public feed endpoint. Scheduled execution becomes relevant after the workflow reaches the default branch.
- Do not delete a raw object while a retained manifest references it. Archive selected scientific cases deliberately, keeping their producer code and native metadata. A service being reachable is not evidence that its measurements are fresh or scientifically usable.

The normalized measurements are spacecraft context. They are not yet a calibrated input to local lunar charging, radiation dose, temperature or exosphere pressure. See the [product guide](../observation-streams.md) for exact endpoints and policies.

## 4. What was verified

The pinned CI run passed **13 foundation Python tests + 20 observation Python tests + 31 Node tests = 64 tests**, plus native-response replay, FAIR integrity checks, film/transcript checks, static site assembly and Chromium. The browser test covers touchdown and rewind, Sandbox isolation, dated observations, raw/code evidence export, restored Now mode after back/forward caching, and an upstream outage. It uses retained genuine responses so ordinary CI does not depend on today's provider availability. Its screenshot was inspected.

The three FAIR exports also passed full Draft 2020-12 validation, and CFF passed its official schema locally. Generated metadata was byte-identical across Python 3.12.16, 3.13 and 3.14.10. These checks do not imply that every supported environment was tested. Local Chrome could not start because this session's execution environment blocked a required socket operation; the actual browser verification ran successfully in GitHub Actions.

The four archived March 2025 contact residuals are **−2.681, −3.415, −2.389 and −2.394 s**, checked against a **5 s** regression limit. This covers one site and event, comparing computed ephemerides. It does not measure irradiance accuracy or establish a universal timing uncertainty. The [validation note](../scientific-validation.md) records approximations and thermal convergence results.

### Reproduce offline from the repository root

Use Python 3.9+ and Node.js 22+ (CI uses Node 24); the media check requires `ffprobe`. These commands use the bundled evidence:

```sh
python3 -B tools/check.py
python3 -B tools/check_observations.py
python3 -B tools/fetch_observations.py --check
node --test tools/check_*.mjs
python3 -B tools/check_fair.py
python3 -B tours/build_transcripts.py --check
python3 -B tools/check_publication.py
git diff --check
```

For the browser test, start `python3 -m http.server 8000 --bind 127.0.0.1` in another terminal, then run `node tools/smoke_browser.mjs http://127.0.0.1:8000/`. Chrome is required; set `CHROME_BIN` if it is not at the default path. Ordinary CI verifies the retained fixtures; the separate service workflow performs the online freshness check.

### Regeneration and publication discipline

After changing the Python observation adapter, review its consequences and rebuild derived observations from their existing raw bytes:

```sh
python3 -B tools/fetch_observations.py --replay
python3 -B tools/fetch_observations.py --rebuild-capture
python3 -B tools/fetch_observations.py --check
```

This preserves the original retrieval times. A new capture is a separate operation: `python3 -B tools/fetch_observations.py --output /tmp/moon-twin-observations`.

After all source, documentation and data changes, regenerate the exports:

```sh
python3 -B tools/build_metadata.py
python3 -B tools/check_fair.py
```

Edit the maintained records: `data/sources.tsv`, `data/asset-provenance.tsv`, native observation manifests, `docs/assumptions.html`, `data/body.json` and `data/metadata/project.json`. Do not independently edit their generated source/input/assumption exports, CFF or RO-Crate. Changing an assumption heading changes its exported identifier and should be treated as an identifier migration. The contracts in `schemas/{sources,assumptions,inventory}.schema.json` and the observation schema can be checked with a full Draft 2020-12 validator; adding schema keywords also requires corresponding support in the dependency-free local validator.

Stage every intended source change together with its generated metadata. In this session the first CI run failed because `surface.html` was accidentally omitted while the exported hashes already described its new contents. Including that file resolved the failure. Verify the **exact staged tree**, not just the working directory, before publishing a further provenance change:

```sh
moon_review_tree=$(mktemp -d)
git archive "$(git write-tree)" | tar -xf - -C "$moon_review_tree"
(
  cd "$moon_review_tree"
  python3 -B tools/check_fair.py
  python3 -B tools/fetch_observations.py --check
)
```

Keep temporary downloads and diagnostics outside the repository. The metadata generator intentionally works without Git and will enumerate eligible untracked files too. Preserve native raw bytes and the `.gitattributes` exceptions. Do not repair checksum failures by changing recorded hashes without checking what actually changed.

## 5. Recommended next work, in order

### A. Integrate the two reviewed workstreams

Start by reading the current PR heads and discussions. PR #2's earlier body still says no live-feed reply was visible; the linked coordination comment and PR #3 now provide that interface. This handoff does not merge either PR.

1. Combine the implementation and benchmark branches in an integration branch, preserving both sets of assumptions, tests, raw references and producer snapshots.
2. Extend `tools/build_metadata.py` deliberately for `benchmarks/`: the `PROJECT_DIRS` distribution allowlist, the `inventory_export` scientific-input selection and the `manifest_records` discovery currently treat that directory differently from `data/`. Adding the directory to the allowlist alone is insufficient to provide typed input provenance. Map the benchmark manifest conventions rather than assuming every record uses the same keys.
3. Generate one coherent source catalogue and RO-Crate from maintained records; do not resolve a generated-file conflict by simply selecting one branch's export. Use the existing `horizons` source ID and retain frame, solution, query, acquisition time, original responses and acquisition-script hashes.
4. Preserve PR #2's predeclared B002 tolerance separately from this branch's 5 s regression. Their 30 s versus 60 s reference sampling is a useful diagnostic, not a reason to silently overwrite either baseline.
5. Run both test suites and both benchmark reproductions from the combined snapshot. Publish the exact source commit and regenerated reports; distinguish integration changes from new physical corrections.

**Completion evidence:** all benchmark inputs appear in the generated inventory with provenance, both branches' tests pass, benchmark residual changes are explained, and the published report identifies the tested source snapshot.

### B. Resolve geometry and clock error contributions

Extend the model observatory with matched observer, lunar frame, time scale and apparent/geometric conventions, then use reserved epochs/events and multiple sites. A SPICE comparison can help isolate differences, with shared JPL ancestry recorded. PR #2's isolated TT−UTC experiment is diagnostic; no production clock correction was applied in this session. Keep it as a controlled comparison until the remaining frame and observer differences are understood.

The original review overstated the significance of the approximately 0.165° change in local vertical over 5 km. Scene and sky already share an Eagle tangent frame. Do not add a sky-only rotation. Test finite-distance observer parallax, reference height and lunar frame realization explicitly. The correction to the original review is documented in [scientific validation](../scientific-validation.md#coordinate-frame-correction-to-the-original-review).

**Completion evidence:** residuals by observable and regime, sampling/numerical contributions separated from reference and measurement uncertainties, and explicit unknown covariance where independence is not established.

### C. Add physical validation one observable at a time

| Priority | Suggested increment | Required evidence before claiming accuracy |
| --- | --- | --- |
| Thermal | Retain calibrated Diviner channels, footprints, geometry and times; evaluate a 1D conduction model and rock/roughness treatment | Predicted radiance through the instrument observation operator, separate fitting/held-out products, residuals and uncertainty; timestep convergence alone is insufficient |
| Plasma | Import longer matched ARTEMIS trajectories and particle measurements; define propagation delay, lunar wake and terrestrial magnetotail regimes | Independent intervals, justified time matching and transport uncertainty before connecting an estimated driver to surface charging |
| Exosphere | Evaluate ballistic transport as density along the retained LADEE trajectory | Comparison in the measured quantity and units; surface momentum flux and spacecraft number density cannot be compared directly |
| Historical scene and terrain | Register Apollo photographs and control points, recover artifact deployment bounds and ascent geometry, assess DEM blending | Held-out camera views, stated frame/datum, placement and elevation residuals; unresolved positions and dates stay unknown |

Use the existing [machine-readable validation plan](../../data/validation/plan.json) and the model observatory rather than creating a second independent error-budget system. Each new claim should identify its observation operator, matching rules, source products, uncertainty and applicability before a tolerance is selected from results. Keep issue #1 open until its remaining scientific items are resolved or explicitly respecified.

### D. Prepare an archival release when the owner chooses

Resolve the original code/prose licence and check redistribution terms for the actual deposited bundle. Select a version, author list and preservation service; freeze code, raw products, metadata and validation results. Obtain a real version DOI only at the agreed release step, and distinguish it from any concept DOI. Update CFF and RO-Crate from the returned record and verify the deposited snapshot. The detailed sequence is in [FAIR guidance](../fair.md#reuse-and-a-later-doi).

There is a specific implementation task at that point: `project.json`'s citation `version` and `doi` currently populate CFF only. `crate_export()` still uses the repository URL as the dataset identifier and the original publication date `2026-12-11`. Extend the generator to represent the release identifier, version and actual release date consistently in CFF and RO-Crate; merely filling the existing citation fields is not sufficient. No release values should be fabricated in advance.

## 6. Practical assessment

The session made the prototype's evidence and time semantics inspectable and reproducible, corrected several identifiable mistakes, and connected the first public observations. Its strongest next scientific improvement is a measured, held-out residual for a clearly defined observable. More streams or more elaborate rendering should be assessed against that objective. The implemented provenance and benchmark interfaces are intended to make such comparisons possible without presenting illustrative surface physics as calibrated measurement.
