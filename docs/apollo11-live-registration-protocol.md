# Apollo 11 live registration protocol (draft, WP3)

Status: **draft, decisions A, B (5946 candidate), C, D and E taken, nothing frozen, no fit run** · 15 December 2026 · proposed case **B009**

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

## 5. Owner decisions (UW, card 8be5, 2026-12-15 09:38; full id 20261215-093359-8be5)

- **A** Artifact: the laser reflector array in construction v2.
- **B** Frames: the lead lists candidate AS11 frames with hashes and ancestry from the retained archive; UW picks calibration and holdout. Still open until that list is reviewed.
- **C** Camera model: per-frame pose and focal length fitted; artifact geometry and site frame fixed.
- **D** Decision rule: report only for the first B009 run; a tolerance for a later case comes from the measured pick spread.

## 6. Candidate frames for decision B (repository evidence only, 2026-12-15)

Only frames the repository itself records as showing the reflector are listed. A search of NASA's full frame index has not been done.

| Frame | Shows (repository record) | Native scan retained | Native sha256 | Ancestry statement | Usable as |
|---|---|---|---|---|---|
| AS11-40-5952 | Laser target with LM in background | yes, 4400 x 4600 | `db879b485c96b063d58ff412f14aaf776734bdaaaa76aedd5c45150df028520e` | none | B008 development evidence; calibration only, never holdout |
| AS11-40-5948 | PSEP in foreground, reflector beyond it, flag in background | thumbnail only (sha256 `41dae5f1...f004`) | unknown | none | holdout candidate; native scan must be fetched and hashed first, reflector likely small in frame |
| AS11-40-5942 | Reflector carried in the astronaut's hand | thumbnail only (sha256 `e566817f...03ec`) | unknown | none | not suitable: undeployed, no site geometry |

AS11-40-5950 (retained, hash `2b8157aa...7566`) is recorded as the assembled seismometer, not the reflector, and the repository treats it as not proven independent of the full Moon Twin. It does not help B009 unless the reflector is visible, which the record does not say.

Consequence: the repository supports one calibration frame (5952, already used) and at most one holdout (5948). With pose and focal length fitted per frame, a single holdout frame cannot test shared camera parameters. Options for UW: (1) widen the search through NASA's frame index for further deployed-reflector frames (recommended; read-only research, no fit); (2) accept 5948 as the only holdout and report B009 as a one-frame test; (3) hold out features within 5952 instead, which stays same-photograph evidence like B008.

### Frame-index search result (read-only, 2026-12-15 ~10:00; no scan downloaded)

Source: Apollo Lunar Surface Journal image library, <https://apollojournals.org/alsj/a11/images11.html>, captions read verbatim by a helper for 5945 to 5948 and paraphrased for the others (paraphrases need a re-check before use). The JSC Gateway page for 5952 has an empty caption; NASA image-detail pages for 5947 to 5952 returned 404.

| Frame | ALSJ caption says | Status of the reflector |
|---|---|---|
| AS11-40-5945 | "Buzz has put the LRRR down on the surface and has turned to his left to find a spot for the seismometer." | set on the surface, alignment and levelling not stated |
| AS11-40-5946 | "The Gold camera is to the right of Buzz and the LRRR is to the left of him with the TV camera beyond." | on the surface, in the background; **new candidate** |
| AS11-40-5947 | release pins, discarded hardware; no LRRR | not stated |
| AS11-40-5948 | "Buzz has now deployed both the east and west solar panels on the seismometer."; no LRRR | **conflicts with the repository record** above, which quotes the NASA library caption for 5948 as naming the reflector; unresolved |
| AS11-40-5952 | post-deployment documentation photo of the LRRR | deployed (B008 frame) |
| AS11-45-6713 | boulder anaglyph; refers to 5952 | reflector not stated in frame |

No source calls any frame a rescan or duplicate of another. Updated candidate set: **5946** (new, ALSJ), **5948** (caption conflict, to be resolved by reading both NASA caption sources), and 5952 (calibration only). Native scans for 5946 and 5948 must be fetched and hashed before any pick, which needs a separate go.

## 7. Required before any freeze (from a WebUI review, job 371012202be4452190e63c6c70a02f45, 2026-12-15, rated useful; the lead agrees with each item)

1. **Holdout camera.** A pose fitted on one exposure does not transfer to another. State where each holdout camera comes from: independent camera information or prespecified non-reflector landmarks. If reflector points set the camera, score disjoint points and call the result a within-frame check, not an independent prediction.
2. **Identifiability.** Pose plus focal length is seven unknowns per frame. Count usable constraints and predeclare rank, conditioning and minimum coverage checks; a small, near-planar reflector can leave focal length and depth poorly separated.
3. **Shape versus site placement.** If reflector points alone fix the pose, the fixed site frame does not test the reflector's absolute position; state which claims need external site anchors.
4. **Eligibility rules first.** Fix search scope, visibility, minimum projected size, occlusion, deployment state and tie-breaks before the split; verify 5946 and 5948 on native scans (captions do not establish suitability or ancestry).
5. **Prior exposure.** Record whether any candidate image informed construction v2, site placement or camera choices.
6. **Few holdouts are descriptive.** One or two frames are not a population test; report frame-level results and residual maps, never feature residuals as independent samples.
7. **Fit recipe frozen.** Projection, principal point, focal bounds or sharing, distortion and scan corrections, weights or loss, initialisation, retries, outlier handling, convergence and failure rules.
8. **Picks.** Freeze feature definitions with their 3D counterparts; lock holdout picks before anyone sees predictions or overlays; retain every pick. Repeated picks measure repeatability, not accuracy.
9. **Missing points.** Set a minimum count and spatial coverage, define the scoring denominator, report unscorable frames.
10. **Metrics reproducible.** Native-pixel coordinates, N as the number of scored points, exact projected-size definition.
11. **Report-only.** Per decision D, B009 has no tolerance; a later threshold is frozen before fresh holdout evidence is evaluated.
12. **Holdout spent.** Separate eligibility review from access to predictions or residuals; log aborts; a reused holdout is not fresh under a new case ID.
13. **Freeze boundary.** A, C and D are decided but not frozen; frame selection and feature picking are separate steps; pin scans, transforms, model dependencies and evaluation code.

## 8. Decision B progress (UW, card c2d5, 2026-12-15 09:54)

UW chose **AS11-40-5946 as the holdout candidate** and asked for the 5948 caption conflict to be resolved read-only.

**5948 resolved (read-only, 2026-12-15).** It is a difference in caption scope, not a contradiction. The NASA image library description (<https://images-api.nasa.gov/search?nasa_id=as11-40-5948>, title "Astronaut Edwin Aldrin after deployment of EASEP on surface of moon") says "beyond it is the Laser Ranging Retro-Reflector (LR-3)" and matches the repository record (`data/originals/apollo11-photos.json`, 5948 entry). The ALSJ caption is a shorter commentary text that does not mention the reflector. Both are consistent with the reflector being in frame; neither says how large it appears. 5948 stays a second holdout candidate, subject to the eligibility rules in section 7. The NASA library caption for 5946 has not been read yet (only the ALSJ one).

**Native-scan fetch (proposal only, needs its own go).** Source pattern as for 5952: `https://eol.jsc.nasa.gov/DatabaseImages/ISD/highres/AS11/AS11-40-5946.JPG` and `...-5948.JPG`, with the JSC catalog page as the provenance record. Steps: download each file once to a new empty directory, no overwrite; record bytes, sha256 and pixel size; write a manifest like `benchmarks/fixtures/apollo11-photographs/v1/manifest.json` in a new `v2` folder; compare the pixel size and orientation with 5952 (4400 x 4600); no crop, resize or recompression. No picks and no fit follow in the same step. The NASA library also offers an `~orig.jpg`, a different derivative; the manifest must say which one is used.

**Scans retained (UW, card 210c, 2026-12-15 09:57).** [Manifest v2](../benchmarks/fixtures/apollo11-photographs/v2/manifest.json): AS11-40-5946 2,261,938 bytes, sha256 `ca446afd30023ef13353edd5412c10788ae20fb2dbddddcf31d2c90ba6fe34ca`; AS11-40-5948 2,249,345 bytes, sha256 `677123eb2e278c0bc095b041df4d1d592b93b5b775641b246dc188524a00feef`; both 4400 x 4600 RGB JSC Gateway ISD highres JPEGs, unmodified. No picks, fit or eligibility judgement yet.

## 9. Eligibility look at 5946 and 5948 (lead's visual reading, 2026-12-15 ~10:15; read-only, no picks, no fit)

Method: both native scans viewed at reduced size and one 900 x 900 px native-resolution crop of the reflector region in each. This is a human-style reading by the lead (an AI session) and needs UW's own look; it applies the section 7 eligibility items 4 and 6 only.

| Check | AS11-40-5946 | AS11-40-5948 |
|---|---|---|
| Reflector identified | yes: white tilted structure left of the astronaut with its legs, left of the PSEP, matching the ALSJ wording "LRRR is to the left of him" (identification by the lead; to be confirmed by UW) | yes: same structure, beyond the PSEP |
| Occlusion | unobstructed; the astronaut's arm is close to its right side but does not cover it | partly crossed by the PSEP antenna mast and the dust-covered boulder in front of its right end |
| Size in frame | about 250 native px wide (about 5.5% of the image width) | similar, about 250 to 300 native px |
| Aperture grid visible | **no**: the structure is seen at a grazing or rear angle; individual apertures cannot be distinguished | **no** |
| Usable features | outline of the structure, leg and foot points, panel edges; roughly 6 to 10 candidate points, each ambiguous by several native pixels | fewer, because of the mast |
| Reseau crosses | visible nearby, usable for scan geometry | visible nearby |

Consequences for B009:

1. 5946 is eligible as a holdout under the visibility and occlusion rules; 5948 is a weaker, partly occluded second option.
2. Neither frame can test the 10 x 10 aperture layout that B008 tested on 5952. A B009 test on these frames can only test the outline, orientation and position of the whole array, with few points. This is a change of what is tested, and it should go to UW as a question: accept an outline and pose test, or look for a frame with a resolvable aperture face.
3. With about 6 to 10 ambiguous points on one object, a per-frame fit of pose and focal length (decision C) is poorly conditioned (section 7, item 2). Focal length should be fixed to the nominal 60 mm Biogon value for the holdout frames, or taken from the calibration frame, and this has to be frozen before any pick. Recorded as a recommendation, not a decision.
4. Because the 5946 and 5952 views are from different directions, the calibration frame cannot supply a camera for 5946; section 7, item 1 still applies in full.

## 10. Decision E, B009 scope (UW, card 2139, 2026-12-15 10:00)

UW accepted an **outline-and-pose B009** on AS11-40-5946, with 5948 as second candidate, and the **focal length fixed to the nominal 60 mm** for the holdout frames. Consequences: B009 tests the outline, orientation and position of the array, not the aperture layout; the focal-length value and its source are frozen before any pick; section 7 items 1, 2 and 7 (holdout camera, identifiability, fit recipe) still have to be written out before the freeze commit. Nothing is frozen yet.

## 11. Prior exposure of 5948 (section 7, item 5)

AS11-40-5948 was already used on 14 December as a visual comparison target: `tools/capture_visuals.mjs` has a camera pose "resembling" it, and a NASA thumbnail of it with before and after captures sits in `docs/visuals/2026-12-14-frames/` ([handoff](handoffs/2026-12-14-apollo-frames-photometry.md)). That pose informed scene choices for the visual match (ground shading, Eagle and equipment appearance), though no registration was fitted to it. 5948 therefore counts as **exposed development evidence for the look**, and is a weaker holdout than 5946 for any claim about the model's appearance. 5946 has no recorded prior use in the repository (a search of the repository found only a catalogue entry for the frame in `data/originals/apollo11-photos.json`, which lists the JSC page URL and a station time, and no image, pose, capture or comparison). The search covered this repository only; use in earlier sessions that left no record cannot be excluded.
