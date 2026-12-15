# Apollo 11 live registration protocol (draft, WP3)

Status: **draft for owner review, nothing frozen, no fit run** · 15 December 2026 · proposed case **B009**

This note predeclares how one Moon Twin artifact will be tested against archived Apollo photographs, before any frame is picked or any model parameter is fitted. It answers work package WP3 of the consolidated assessment of 15 December (PR #41, not merged). It is a plan, not a result. It changes no model, rendering or parameter, so the [assumptions register](assumptions.html) needs no new entry until a fit exists.

## 1. Two separate questions

| | B008, historical reproduction | B009, live model test |
|---|---|---|
| Question | Does the frozen 12 December result replay byte for byte? | Does the current explorer artifact agree with photographs it was not tuned on? |
| Model | Baseline commit pinned in [B008](../benchmarks/cases/B008.json) | One commit of the live model, pinned at freeze |
| Files | Never edited. `node tools/reproduce_frozen_photographic.mjs`, exit code 2 stays | New case file, new fixtures manifest, new result file |
| Outcome | Reproduces or not | Reported as measured, including a null or negative result |

B008 stays frozen as described in the [photographic protocol](apollo11-photographic-protocol.md). Its sixteen check features are disclosed development evidence and **cannot** count as holdout in B009.

## 2. What B009 predeclares (to be filled before the freeze commit)

Each item is committed, with sha256 for every image, before the first pick is made.

1. **Artifact.** One object, one model commit. Candidate: the laser reflector array in construction v2 ([construction note](apollo11-lrrr-construction-v2.md)), which B008 never evaluated. Alternative: the flag or the LM footpad. *Open decision A.*
2. **Frames.** Calibration frames and holdout frames named by AS11 identifier, each with source URL, native scan hash and ancestry (frames made from the same exposure or a rescan count as one). Holdout frames must be different exposures from every calibration frame, and AS11-40-5952 plus the sixteen B008 checks are excluded from holdout. *Open decision B: which frames; needs a look at the retained archive.*
3. **Correspondences.** Per frame, a list of feature identifiers with roles (calibration or check), picked without a model overlay, original picks preserved, missing features kept as null with a reason, never replaced.
4. **Observation model.** What is fitted (for example camera pose and focal length per calibration frame) and what is fixed (artifact geometry, site frame from the [registration note](apollo11-registration.md)). A free homography is not enough here because it absorbs the very scale and perspective being tested. Plane flattening and lens distortion treatment stated. *Open decision C.*
5. **Pick uncertainty.** Each feature picked at least twice on separate occasions; the spread is the pick uncertainty. Unquantified terms (lens, scan) are reported as unknown, not as zero and not combined in quadrature, as in B008.
6. **Metrics.** Reprojection residuals in pixels on holdout frames only, radial RMS with denominator N, maximum, mean vector, each also as a fraction of the projected object size; calibration residuals reported separately. Correlated residuals within a frame are reported per frame, never pooled as independent.
7. **Decision rule.** Either a numeric tolerance fixed before the freeze, derived from the pick uncertainty, or an explicit statement that B009 reports without pass or fail. No tolerance may be set after seeing holdout residuals. *Open decision D.*
8. **Stopping and amendments.** Holdout frames are looked at once. Any change after the first holdout residual is a new case, not an amendment, and the earlier result stays published.

## 3. Sequence

1. Owner decides A to D. The lead prepares the candidate frame list with hashes; no picks.
2. Freeze commit: case file, manifest, this protocol at revision 1.
3. Picks on calibration frames, then fit, then holdout picks, then evaluation. Each step is its own commit with its inputs hashed.
4. Result file with run commit, model commit, hashes and limits, plus the report page.

## 4. Limits stated now

The photographs constrain the object position and pose only through the camera model chosen; absolute accuracy of the whole landing-site reconstruction is out of scope. Manual picks are not blind to the photograph itself. The phone or screen look of the explorer is not part of B009.

## 5. Open decisions for the owner

- **A** Which artifact: reflector array v2, flag, or LM footpad.
- **B** Which frames are calibration and which holdout.
- **C** Camera model (fitted and fixed quantities).
- **D** Numeric tolerance or report-only.
