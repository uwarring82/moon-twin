# Apollo 11 photographic diagnostic handoff

12 December 2026 · B008 · continuation of the equipment reconstruction

## Result and scope

The [visitor comparison](../apollo11-photographic.html) exposes the first executable source-photograph diagnostic. It uses NASA JSC scan **AS11-40-5952** and the **unchanged production reflector geometry** from commit `b8a71a3fdabc292376560871d6e0a5e8ec5c7f44`. The numerical adapter instantiates the actual production model and reads its aperture instance matrices. It does not duplicate a pitch formula or tune the renderer to this image.

Twelve of sixteen prospective check centres were measurable. The four selected far-row centres remain missing because of overlap, low contrast or uncertain correspondence. The first result is **26.68645 px radial RMS**, **53.77343 px maximum**, and mean signed residual **(−6.01634, +9.82157) px**, prediction minus observation. The mean projected panel diagonal is **648.21502 px**; normalized RMS is **4.11691%**. The four alignment controls are excluded from these statistics. See the [retained JSON report](../../benchmarks/results/2026-12-12-apollo11-photo.json) for full precision, source revision, runtime and input hashes.

These are deterministic discrepancies conditional on this registration and annotation set. They do not establish standard uncertainty, a calibrated camera pose, absolute dimensions or independent physical accuracy. The report's scientific verdict is **indeterminate**; successful input/numerical execution is recorded separately as `integrity.status: "valid"`.

## Prospective records and amendment

The following separate commits were published before the first actual-image numerical evaluation:

| Record | Commit | Content |
| --- | --- | --- |
| Initial protocol | [`1281088`](https://github.com/uwarring82/moon-twin/commit/1281088885e2f9f480b6147d712f618d7753c6db) | Fixed production baseline, four-corner registration, 16 check IDs, missing-data rule, no physical threshold |
| Visibility amendment | [`0ef5c03`](https://github.com/uwarring82/moon-twin/commit/0ef5c03b8dd4604888a7908ee862e5d2db1818a3) | Far panel corner was not identifiable; replace it with a separately declared `r4-c2` control before evaluation |
| Annotation freeze | [`2b33e75`](https://github.com/uwarring82/moon-twin/commit/2b33e752b2569e6c48a459373c16d2cafaa31d2a) | Source-only estimated pixels, missingness, picking method and protocol-content hashes |

The change is visible in history rather than silently rewriting the procedure. Three panel corners and one model-dependent internal centre now determine the eight projective parameters. The registration can absorb layout discrepancy at the internal control. Mixed panel/entrance heights affect both calibration and checking. The unusable fourth corner is retained as a missing observation; no inferred projection is substituted for it.

Annotation used ChatGPT-assisted visual estimates from the unprojected scan and documented contrast crops. Near-row rough coordinates were shared before a second source-only reading. This is not a blinded, statistically independent or human metrological annotation campaign. No model overlay or numerical residual was used while choosing these pixels. The selected observable is the visible **upper aperture/rim ellipse centre**, rather than the lower holder body or a glint maximum. Repeated observer/picking uncertainty is still unknown.

## Files and provenance

- [Raw fixture manifest](../../benchmarks/fixtures/apollo11-photographs/v1/manifest.json): exact JPEG bytes for 5952 and 5950; exact NASA-TM-X-64350 PDF; URLs, byte counts, SHA-256, native dimensions, rights, metadata gaps and evidence ancestry.
- [Primary-index transcription](../../benchmarks/fixtures/apollo11-photographs/v1/metadata/frame-index-rows.json): Magazine S, SO 168 film and nominal 60 mm lens, with source page/row locators. Blank frame times and quantitative pose fields remain null.
- [Annotations](../../benchmarks/fixtures/apollo11-photographs/v1/annotations.json): native-pixel positions, missing reasons, observable definition and pre-result protocol hashes.
- [Case B008](../../benchmarks/cases/B008.json) and [protocol](../apollo11-photographic-protocol.md): separate calibration/check roles, fixed baseline and scope.
- `benchmarks/photographic.mjs`: normalized projective fit, rank checks, projection and residual metrics.
- `benchmarks/photographic-layout.mjs`: extraction from actual production geometry.
- `benchmarks/photographic-case.mjs`: offline, hash-verified input contract and case evaluation.
- `explorer/photographic.js`, `explorer/photographic.css`, [rendered page](../apollo11-photographic.html): persisted-report overlay, contrast/point/vector toggles, full-frame view, accessible selection and complete residual table.
- Source catalogue, validation plan, assumptions, generated input inventory and RO-Crate connect the new evidence through the existing FAIR mechanism.

The JSC scans are 4400 × 4600 pixels with no imported EXIF orientation. They are archival JPEG derivatives of film, not sensor-raw data or calibrated scanner masters. Exact exposure time, camera pose, principal point, distortion, per-camera calibration and geometric scan correction remain unknown. The nominal lens designation is not an exposure setting.

AS11-40-5950 is retained but excluded from this fit and its new feature selection. It is not certified independent of the wider model: upstream published photogrammetry already used the Apollo image family. Do not describe this as an independent held-out validation frame without further ancestry analysis.

## Reproduce and verify

From the repository root, using Node 24 (CI runtime):

```sh
node benchmarks/run.mjs --case B008
node --test tools/check_photographic.mjs
node --test tools/check_benchmarks.mjs
python3 -B tools/check_metadata.py
python3 -B tools/check_fair.py
python3 -B tools/check_publication.py
# Optional independent implementation, requires NumPy:
python3 tools/crosscheck_photographic_svd.py
```

The B008 comparison prints JSON and returns **2** because physical accuracy is indeterminate. Its finite residuals do not cause a photographic pass. Input identity violations throw and become an invalid CLI report. Missing or degenerate controls yield no finite homography or residuals; there is no identity-matrix fallback. Missing checks retain their expected-count contribution.

The default benchmark suite includes B001, B002 and B008. Its expected combined count is **34 pass, 0 fail, 16 indeterminate**; these categories mix legacy regression criteria with photographic accuracy statuses and must be read by case. The legacy test requests B001/B002 explicitly to preserve its original 34-comparison contract.

Numerical tests cover known projective transforms, rank/singularity/horizon failures, large coordinate offsets, missing data, native JPEG dimensions, mutated hashes, protocol identity and actual renderer-instance extraction. Real-case integration checks enforce coverage, provenance and indeterminate scientific status. An independent NumPy homogeneous-SVD calculation is a numerical cross-check, not an additional observation or accuracy estimate. Its [optional script](../../tools/crosscheck_photographic_svd.py) and [retained numerical cross-check](../../benchmarks/results/2026-12-12-apollo11-photo-svd.json) make that check repeatable; the script requires NumPy and prints JSON. Chromium CI tests image decoding, overlay toggles, selected measured/missing features, report/display agreement, desktop/mobile layout and navigation through the equipment guide.

The retained result is generated from a clean source commit before the final report/metadata commit. Later source changes can legitimately differ from its historical code hashes. Do not rewrite this result when a future layout is refined; create a new case revision and result.

## Next scientifically useful step

1. Repeat the source annotations independently, preferably with human review, and distinguish aperture entrance centres from holder/rim appearance. Quantify repeatability without assuming it covers common systematic error.
2. Obtain engineering detail for the panel outline, cube pitch, margins and raised entrance plane. The current discrepancies alone do not identify which parameter is wrong.
3. Use reseau marks and documented camera/scan information to constrain image geometry. Add a second explicitly selected view, accounting for shared source ancestry, before moving to a metric camera fit.
4. State the next model hypothesis and evaluation rule before fitting. Keep the current baseline and designate new checking evidence. These disclosed feature coordinates are now development evidence.

Full scene registration, shadows, radiometry, instrument attitude, footprint covariance and present condition remain separate open questions. This increment improves testability and traceability; it supplies no new calibrated surface coordinates or instrument-operating claim.

Executed from clean source revision [`c5d05b1`](https://github.com/uwarring82/moon-twin/commit/c5d05b14a3c221d5082608fa5e6e17346934b37f), Node v24.24.0. The independent cross-check used NumPy 2.3.5; its maximum predicted-coordinate difference from the JavaScript result is 6.82 × 10⁻¹³ px. That is numerical agreement, not image accuracy.
