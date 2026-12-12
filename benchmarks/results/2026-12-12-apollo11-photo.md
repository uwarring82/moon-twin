# First Apollo 11 photographic diagnostic

12 December 2026 · [Case B008](../cases/B008.json) · [Interactive comparison](../../docs/apollo11-photographic.html) · [Full result](2026-12-12-apollo11-photo.json)

The fixed LRRR model has a **26.69 px radial RMS discrepancy** across twelve measurable, predeclared aperture centres in NASA JSC photograph AS11-40-5952, after the declared projective registration. The largest discrepancy is **53.77 px**. Four selected far-row centres are missing and retain their place in the inventory. No model dimensions or layout parameters were adjusted to this result.

| Quantity | Value | Interpretation |
| --- | ---: | --- |
| Selected check features | 16 | Fixed rows/columns before evaluation |
| Measured check features | 12 | Four far-row observations remain missing |
| Alignment controls | 4 | Three visible panel corners and separate aperture `r4-c2` |
| Check radial RMS | 26.68645 px | Square root of mean squared 2D distance; denominator 12 |
| Maximum check distance | 53.77343 px | At `r4-c9` |
| Mean signed x residual | −6.01634 px | Prediction minus manual observation |
| Mean signed y residual | +9.82157 px | Prediction minus manual observation |
| Mean projected panel diagonal | 648.21502 px | Image-size normalization only |
| Normalized radial RMS | 4.11691% | Not absolute-size or positional uncertainty |
| Execution integrity | Valid | Verified bytes, metadata, roles and finite calculation |
| Physical accuracy | Indeterminate | No quantified uncertainty or physical pass threshold |

The first protocol proposed four panel corners. The far corner was not visually identifiable, so a recorded amendment preceded numerical evaluation. The original freeze, amendment and source-only annotation commits are linked in the [handoff](../../docs/handoffs/2026-12-12-apollo11-photographic.md). The internal calibration centre is excluded from all check summaries. Its use makes the fit conditional on one modeled internal position and can absorb some layout discrepancy there.

This finding does **not** by itself identify an incorrect physical dimension. The homography absorbs panel scale, aspect ratio and perspective. The panel outline and raised apertures are flattened into one plane; apparent ellipse centres can shift under oblique viewing. Pixel picking, lens/film distortion, scan geometry and shared calibration covariance remain unquantified. All check features share one image and are not independent validation photographs. The fitting residual is nearly zero by construction and is not included in the check RMS.

The source archive retains unchanged JPEGs, the NASA frame-index PDF, metadata transcription, image identities and hashes. The numerical report retains the exact executed source revision, runtime, native input hashes and all check rows. An [independent NumPy/SVD script](../../tools/crosscheck_photographic_svd.py) cross-checks the solver; its [retained output](2026-12-12-apollo11-photo-svd.json) adds no observational evidence. The 5950 frame remains unused by this case, with wider shared ancestry explicitly recorded.

Reproduce the JSON with `node benchmarks/run.mjs --case B008`; exit code **2** expresses the indeterminate scientific verdict. Run `node --test tools/check_photographic.mjs` for numerical and integrity verification. The [full protocol](../../docs/apollo11-photographic-protocol.md) specifies how a later calibration should preserve this baseline and choose new evaluation evidence.

Executed from clean source revision [`c5d05b1`](https://github.com/uwarring82/moon-twin/commit/c5d05b14a3c221d5082608fa5e6e17346934b37f), Node v24.24.0. The independent cross-check used NumPy 2.3.5; its maximum predicted-coordinate difference from the JavaScript result is 6.82 × 10⁻¹³ px. That is numerical agreement, not image accuracy.
