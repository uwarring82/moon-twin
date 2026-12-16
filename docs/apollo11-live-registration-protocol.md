# Apollo 11 live registration protocol (draft, WP3)

Status: **draft, decisions A, B (5946 candidate), C, D, E and F taken, nothing frozen, no fit run** · 15 December 2026 · proposed case **B009**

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

## 12. Draft freeze text for section 7 items 1 to 13 (lead's draft, 2026-12-15; **proposal for UW, nothing frozen, no pick made, no fit run**)

Written for the outline-and-pose scope of decision E on AS11-40-5946 (5948 second, exposed). Wording marked **[UW]** is a choice that UW approves or changes at the freeze step; the rest follows from decisions A to E and the section 7 review. A WebUI review (job 20261215 gpt review, rated useful; its five edits are taken in) was done; the freeze approval is still to come.

1. **Holdout camera (item 1).** *Tier 1 only, within-frame consistency (decision F, UW card 2f21):* the camera pose of 5946 is fitted from the pre-assigned fit set (the four front outline corners) and the pre-assigned mid-edge points of the same frame are scored; this is a within-frame check and is named so, never an independent prediction. It describes the array's outline and attitude relative to the fitted camera, not an independent test of its site-frame attitude. *Tier 2, independent prediction from non-reflector landmarks, is not attempted* (UW, card 2f21); the result text says "Tier 2 not attempted" and never replaces it by Tier 1.
2. **Identifiability (item 2), planar fit set (decision F).** Focal length fixed at the nominal 60 mm (decision E; source: Hasselblad Biogon data in the repository record), so the unknowns are six pose parameters; the four coplanar front corners give eight image equations. The fit set is planar by construction, so the singular-value planarity test of the earlier draft is dropped for it. Predeclared instead: no three of the four fit points collinear in the image, and their bounding box at least 40% of the outline's image extent in both axes. A planar target admits a second, mirror-like pose under noise; the fit is started from the logged coarse pose and from its planar mirror, **both solutions are reported with their fit costs**, and no selection is made after seeing a scored residual: the headline pose is the lower fit cost, and if the cost ratio is below 1.5 both are headlined and every metric is given for each. Pose parameterisation: rotation vector plus translation in metres, pixel residuals; the Jacobian is column-scaled to unit norm and a condition number of the scaled Jacobian at the solution above 1e4 marks the frame **unscorable**, reported as such. The focal length in scan pixels, the film-to-scan scale, the principal point and the Reseau treatment are frozen numbers in the case file (a pixel scale from the Reseau grid, not the nominal 60 mm alone); fitting in corrected coordinates is mapped back to native pixels by a stated transform. Reseau treatment: the crosses are checked on the scan and the correction is stated **not applied** unless they show a scale error above 0.5 px (UW, card 2f21, as recommended).
3. **Shape versus site placement (item 3).** Tier 1 tests the array's shape and attitude as seen from the fitted camera only. It does not test the array's absolute position in the site frame; a claim about position needs the Tier 2 anchors. B009 states this in its result text.
4. **Eligibility (item 4).** Fixed before any pick: scope is the 5946 native scan (sha256 in manifest v2); a feature counts as visible when the lead can mark it to within 5 native px on two separate occasions without overlay; minimum projected size 150 native px for the array outline; the two repeat marks of the eligibility test are made by the lead on a copy without overlay and kept as eligibility marks, separate from evaluation picks; section 9 reports a size and occlusion reading only, so the repeat-mark test is still to be done before the freeze. Ties: the lower frame number wins. 5948 is used only as a second, descriptive frame (item 5), never to rescue a failed 5946.
5. **Prior exposure (item 5).** 5946: no recorded use (section 11). 5948: exposed (section 11); reported as development-exposed, outside the holdout claim. Construction v2 and the site frame were not tuned on either frame as far as the repository shows; earlier unrecorded sessions cannot be excluded and the result text says so.
6. **Few holdouts (item 6).** 5946 is the only frame eligible for holdout scoring; 5948 may be reported separately as descriptive. Report per-frame residual maps and per-point vectors; no pooled statistics, no confidence interval across frames, no wording such as "validated".
7. **Fit recipe (item 7).** Pinhole projection, square pixels, principal point at the scan centre after Reseau-based scan correction is checked and either applied or stated not applied **[UW]**; no lens distortion (Biogon, small field, stated as an unquantified term); focal length 60 mm fixed; unweighted least squares on pixel residuals; initialisation from a manual coarse pose set before the first pick and logged; at most 3 restarts with perturbed starts, best by cost, all logged; no outlier rejection (a point is removed only if it was marked missing at pick time); convergence when the cost change is below 1e-9 relative or after 200 iterations; non-convergence is reported as failure, never retried with other settings.
8. **Picks (item 8).** The feature list and the 3D counterpart of each come from [`lrrr-b009-feature-list.json`](../data/models/apollo11-equipment/lrrr-b009-feature-list.json) (section 13) and are written into the case file before the first pick. **Fit set: the four front outline corners `F-*`. Score set: three of the four mid-edge points `M-*`** (midpoints of the front edges; derived from the corners, so the score tests straightness and perspective consistency of the outline, not independent geometry; the result text says so). All four mid-edge points get eligibility marks (item 4); the score set is the three with the smallest eligibility repeat-mark spread, ties by the order `M-xm`, `M-xp`, `M-zm`, `M-zp`, fixed before any evaluation pick. Holdout picks are locked (committed with sha256) before the lead or any worker sees a prediction, overlay or residual. Each point is picked twice; the mean of the two supplies the fit and score coordinate; a missing repeat makes the point missing. All repeats are kept; the spread is repeatability, not accuracy, and is reported as such. If a fit corner is missing or ineligible the frame is unscorable and features are not reassigned.
9. **Missing points (item 9).** Minimum 4 fit points (all four corners) and 3 scored points on at least three different edges (replacing the earlier two-thirds bounding-box rule, which three mid-edge points cannot meet); the denominator is the number of scored points; a frame below the minimum is reported unscorable and the case result says "not tested".
10. **Metrics (item 10).** Native-pixel coordinates of the 4400 x 4600 scan, origin top left, pixel centres at integer plus 0.5. Radial RMS with N = scored points, maximum, mean vector, each also as a fraction of the array's projected diagonal (distance between the two farthest outline corners in the fitted projection).
11. **Report-only (item 11).** No tolerance, per decision D. A tolerance for a later case is frozen from the measured pick spread before that case's fresh holdout is looked at.
12. **Holdout spent (item 12).** Eligibility review (section 9) is complete and separate from any prediction. Holdout is spent at the first computation of a residual on the locked 5946 score set (fitting itself computes fit-set residuals, which do not spend it); an aborted fit that produced no score residual does not spend it, but is logged. Aborts, including a failed fit, are logged in the case file; a repeat on 5946 is a new case that reports the earlier result beside it and is not labelled fresh.
13. **Freeze boundary (item 13).** The freeze commit contains: case file B009, manifest v2 with the 5946 hash, the feature list with 3D counterparts and the fit and score assignment (made before the freeze), the fit recipe above, the model commit and the dependency and evaluation-code hashes, and this protocol at revision 1. Order: frame selection (done), then the model-side feature list with unique 3D counterparts and the fit and score assignment, then the freeze approved by **[UW]**, then evaluation picks with their hash lock, then fit and score; the lead does not make the freeze commit without UW. The coarse starting pose is logged before the first evaluation pick and may use only the scan, the site frame and the model, never a pick or prediction. Unresolved 3D counterparts block the freeze.

Open for the freeze step: the repeat-mark eligibility test on 5946 (including the four mid-edge points) and UW's freeze commit. The Reseau treatment and Tier 2 are settled by decision F; the feature list is in section 13.

## 13. Model-side feature list with 3D counterparts (lead's draft, 2026-12-15; **nothing frozen, no pick, no fit**)

Closes the last "list needed from the model" item of section 12. [`tools/wp3_feature_list.mjs`](../tools/wp3_feature_list.mjs) builds the live reflector (construction v2) with the real explorer terrain and writes [`lrrr-b009-feature-list.json`](../data/models/apollo11-equipment/lrrr-b009-feature-list.json): panel-local coordinates and the site offset (east, north, up in metres from the model anchor) of every candidate point, with the sha256 of the three input files. It is deterministic (two runs give the same bytes) and introduces no parameter, so the assumptions register needs no entry.

| Group | Ids (suffix = panel-local sign of x and z; not compass labels) | Counterpart in the real object | Use in B009 |
|---|---|---|---|
| Front outline corners | `F-xm_zm`, `F-xp_zm`, `F-xp_zp`, `F-xm_zp` | **Unique**: corners of the retained 460 x 460 mm nominal outline. The front datum (+15 mm) is a registration parameter, not a measured datum. | Candidate fit and score points |
| Rear outline corners | `R-*` | Defined in the model only. Same x,z as the front corners, 60 mm lower; the source web depth is about 101.6 mm and unapplied, so each can be wrong by about 42 mm along the normal. | Not for fit or score unless UW accepts the depth uncertainty |
| Corner aperture centres | `A-*` | Defined in the model only (adopted 460/11 mm pitch, not measured); apertures were not resolvable in 5946 (section 9). | Not usable |
| Rear mount pads | `P-*` | Four interfaces exist in the source; positions and sizes are chosen. | Not usable |
| Stand feet | `S-*` | None: the retained stand is illustrative and its feet follow display terrain. | Not usable |

Findings for the freeze (a WebUI review, job 541f4b19a8604595876bba078f8b5729, rated useful, agreed with the verdict and its edits are taken in):

1. **Only four points have a unique 3D counterpart**: the front outline corners. "Unique" means one nominal model correspondence, not a verified image mark; visibility and repeatability come from the repeat-mark test (section 12 item 4). Section 12 items 2 and 9 need at least six fit points and three separate scored points, nine distinct points in all, with a non-planar fit set. Four coplanar corners have a smallest-to-largest singular value ratio of exactly 0 for any view, so the fit set **fails the rule as written**, a definite failure and not a predicted conditioning result. Extra points alone do not repair it: any enlarged set must still pass the image non-collinearity, the 0.05 ratio and the two-thirds spread of the scored points. This follows from decision E (outline and pose).
2. Extra points would have to come from the visible structure itself (for example the depth edges of the side cover, the leg tops) and need a source-based counterpart, which the model does not give: the legs and stand are illustrative and the depth is unapplied.
3. Of the four corners, none is yet known to be visible and markable in 5946 (section 9: about 6 to 10 ambiguous points); the repeat-mark test comes first.
4. With known intrinsics (focal length, principal point, scan scale as frozen in section 12 item 2) a planar target fixes the pose uniquely by cheirality in exact perspective; under noise and weak perspective two plausible poses can remain. The conditioning check of section 12 item 2 would flag this.
5. The listed coordinates assume the adopted geometry (460 mm outline, front datum +15 mm, 60 mm illustrative depth, 23.5 degree tilt, yaw 90 degrees). Whether the front datum is fixed or fitted must be stated at the freeze: in a front-corner-only fit a common offset along the normal is confounded with camera translation. The 42 mm figure is the difference between the adopted 60 mm and the cited about 101.6 mm web depth, not an error bound on the rear corners.

Questions for UW are collected on one card (see the journal); the list above only records what the model supports.

## 14. Decision F, planar fit set (UW, card 2f21 = 20261215-173332-2f21, answer y1, 2026-12-15 17:41:58)

Section 13 showed that only the four coplanar front corners have a unique 3D counterpart. UW chose option a: a planar four-corner fit with the focal length fixed, three mid-edge points scored. Tier 2 is not attempted and the Reseau crosses are checked, correction not applied unless the scale error exceeds 0.5 px (the card's stated recommendations; no other word came in the thread). Section 12 items 1, 2, 8 and 9 are rewritten accordingly in their bodies. Consequences stated for the result text: the score points are midpoints of the fit corners' edges, so the test is weak (outline straightness and perspective consistency), not a test of the array's position, depth or aperture layout; a planar pose can have two solutions, both reported. **Numbers that are the lead's proposals, not UW's words, for the freeze review:** focal length fixed at 60 mm (decision E), the 1.5 cost ratio for reporting both planar poses, the 40% spread and 1e4 condition limits, selecting the score set by smallest eligibility repeat-mark spread, and "3 scored points on at least three edges". Nothing is frozen; the freeze commit stays with UW after the repeat-mark eligibility test of 5946.

## 15. Second look at 5946 before the repeat-mark test (lead's visual reading, 2026-12-15 ~18:00; read-only, **no marks made, no pick, no fit**; needs UW's own look)

Method: the native scan (sha256 in manifest v2, verified) cropped to x 1440 to 1840, y 2080 to 2380 native px, enlarged three times, with a tick scale on the margins only and no model overlay (crop kept outside the repository at `<local-jobs>/2026-12-15-moon-twin/crop5946-reflector-400x300-3x.png`; a copy is made from the scan, not a new data source).

Reading by the lead (an AI session; unconfirmed): the structure is the array seen from the **rear and from a grazing angle**. White ribs, mounts and base dominate the lower and central parts. The array face, if it is the long dark diagonal band running from about native (1573, 2223) to (1673, 2145) (two to three pixel-widths thick at this scale), is seen almost edge-on. A white box-like part at the upper right end is not identified. Consequence for decision F: **at most the two ends of the dark band are candidate front corners, and not with certainty; the other two front corners are hidden or not distinguishable**, so the planar four-corner fit set of section 14 may not be pickable at all, and the four mid-edge points are even less clear. This is a reading of a soft scan, to be judged by UW; the formal repeat-mark test (section 12 item 4) has not been made. If UW agrees, the B009 case on 5946 ends as "not tested" under the rules of section 12 item 9, or needs a different frame or a decision to count rear structure with unapplied depth (the earlier option c).

## 16. Repeat-mark look at 5946, AI marks (lead's reading, 2026-12-15T18:01:54+01:00; after UW's answer "corners markable" on card 20261215-174638-d943; **eligibility marks only, no evaluation pick, no fit, nothing frozen**)

Marks file and the two crops (4x and 5x, tick scale only, no overlay), kept together outside the repository: `<local-jobs>/2026-12-15-moon-twin/marks5946/` (`marks5946-eligibility-ai.json`, `SHA256SUMS`). Five candidate image features were marked twice from two different crops, native px: the two passes differ by 0.0, 0.5, 1.0, 1.0 and 2.5 px, all below the 5 px limit of section 12 item 4.

What this does **not** show: (a) both passes are by the same AI reader on the same soft scan, so the agreement is weak evidence of repeatability (one point agrees to 0.0 px, which suggests the second pass was not independent of the first); (b) the five features (bright dot at the left end of the dark band, red tip and right corner of the white box, lower end of the box edge, red spot at lower left) are not shown to be the front outline corners `F-*` of the feature list: with the array seen near edge-on or from the rear (section 15), their identity with the four coplanar front corners is the unresolved part, and it needs UW's look at the crops. UW's answer "markable" is taken as the direction; this section is not an eligibility ruling.

## 17. Planar four-corner fit set on 5946, first run (moon-twin-lead-1215g, 2026-12-15 evening; **proposal, nothing frozen, AI marks with weak independence, not a scored holdout result**)

Run after UW's answer y1 on card 20261215-180338-1021 ("marks are the 4 front corners"). The answer does not say which four of the five marks C1 to C5 are the corners, nor their order, so [`tools/wp3_planar_fit_5946.py`](../tools/wp3_planar_fit_5946.py) fits all 120 injective assignments with the section 12 recipe (pinhole, square pixels, principal point at the scan centre, focal length fixed at 4800 px = 60 mm over an assumed 55 mm frame of 4400 px, six pose unknowns, eight equations, unweighted pixel residuals, 60 random starts, the two best distinct minima kept). Result: [`benchmarks/results/2026-12-15-b009-planar-fit-5946-proposal.json`](../benchmarks/results/2026-12-15-b009-planar-fit-5946-proposal.json), also at focal length -10% and +10%. No mid-edge point was marked, so **nothing was scored and the holdout is not spent**.

Findings:
1. The best subset is C1, C2, C4, C5 (every order equivalent under the square's symmetry gives the same cost): RMS fit residual 3.8 px for one planar pose and 4.1 px for the other, cost ratio 1.1, below the 1.5 limit, so **both poses are headlined**. The next subsets (containing C3) fit at 9.6 px and worse. With 8 equations and 6 unknowns the residual is two degrees of freedom, so a small value says little.
2. Both poses put the array plane at 71 to 81 degrees from the viewing direction, i.e. near edge-on, at about 13.6 m. That agrees with section 15 and means the fit is poorly conditioned (the condition number of section 12 item 2 was not computed; treat the frame as probably **unscorable**).
3. Which marks are corners is still not established: C1, C2, C4, C5 do not look like a square's corners in the crops (section 16), and the winning subset is chosen by fit cost, which is not allowed as a selection rule for the headline. The assignment must come from UW's reading or the case ends "not tested" (section 12 item 9).
4. The Reseau scale was not measured; the pixel focal length is an assumption, and the +-10% runs (in the JSON) are a sensitivity, not a calibration.

Open for UW (via NumberOne): name the four corners and their order in the crops, or close 5946 as not tested; then mid-edge marks, the freeze question and UW's freeze approval. Sections 12 and 14 are unchanged in wording; this section is the run record.

## 18. UW's answer on the corner identity (card 20261215-195225-2b62, answered 2026-12-15T20:34:23+01:00, y1 "yes, as labelled")

UW accepted the labelled crop (sha256 `1859676dae829192f7c887471ec4f436bdebd304a7b17aa5f13292f3419ebb78`): C1 = F-xm_zm, C5 = F-xp_zm, C4 = F-xp_zp, C2 = F-xm_zp, C3 unused. Sections 16 and 17 stand with that assignment: fit rms 3.8 and 4.1 px for the two planar poses, cost ratio 1.1 so both are headlined, plane 71 to 81 degrees from the view direction (weakly conditioned, scale not measured). The assignment is UW's look, not a result of the fit cost.

Next step as UW's option says: mid-edge marks. Lead's note before making them (no marks made yet): a mid-edge point lies on an edge with no landmark of its own, so a repeat mark there only repeats where the reader puts a point along the line between two corner marks; the 5 px repeatability test of section 12 item 4 cannot tell a visible feature from a geometric midpoint. A score set made this way would test little beyond the corner marks themselves. To be decided with NumberOne and UW: make the mid-edge marks anyway and label the result as a derived-point consistency check, or close B009 on 5946 as "not tested" under section 12 item 9. Nothing is frozen and the holdout is not spent.

## 19. Derived mid-edge points adopted (UW, card 20261215-203535-b25d, y1 "derived points", 2026-12-15T20:38:05+01:00; **nothing scored, nothing fitted on them, nothing frozen**)

UW adopted the four mid-edge points as **labelled derived points**: file `midedge5946-derived.json` (kept with the marks outside the repository in `<local-jobs>/2026-12-15-moon-twin/marks5946/`, sha256 `0110603fc66bea30641588dcc5a1662c17b73c2617444ccf7ddee9767b297cb3`), computed from the four accepted corner marks in two ways (image midpoint, square-homography midpoint). They are not image features and not repeat marks. The score set is therefore a consistency check of the corner marks and the perspective, not an independent test.

Spread of the two derivations: 0.74, 1.33, 13.85 and 14.64 px on the four edges (xm_zm to xp_zm, xp_zp to xm_zp, xm_zp to xm_zm, xp_zm to xp_zp). Applying the section 12 item 8 rule (three with the smallest spread, as a proposal for the freeze review, not yet applied) gives the first three of that list; the xp_zm to xp_zp edge is the one left out. Which of the two derivations supplies the score coordinate (the homography one is consistent with perspective, the image midpoint is not) is **unresolved and needs a freeze decision**, since they differ by 14 px on two edges.

Still open: the freeze approval (UW), the Reseau scale, the condition number of the fit, and the wording that the result text carries ("derived-point consistency check, both planar poses near edge-on, Tier 2 not attempted"). The holdout is not spent.

## 20. Closure: B009 on AS11-40-5946 is **not tested** (UW, card 20261215-203923-856b, y2 "not tested", 2026-12-15T20:42:28+01:00)

UW chose not to freeze. B009 on 5946 is closed under section 12 item 9 as **not tested**: nothing was frozen, no mid-edge point was scored, no score residual was computed, and the holdout is **not spent** (section 12 item 12). What exists is a record, not a result: AI eligibility marks C1 to C5 (section 16), the planar corner fit with both poses near edge-on and rms 3.8 and 4.1 px (section 17, condition number about 15 by [`tools/wp3_planar_fit_cond_5946.py`](../tools/wp3_planar_fit_cond_5946.py)), UW's corner assignment (section 18) and the derived mid-edge points (section 19). Reasons recorded for the closure: the array is seen near edge-on, the Reseau scale was not measured, the corner marks are AI marks of a soft scan, and a score set derived from the corners cannot test the model independently. Tier 2 was not attempted. 5946 stays unspent for any later case with a better view or a measured scale, which would be a new case with its own freeze. Open for WP3: a frame with a resolvable front face (read-only search, UW card c2d5 option, not asked tonight).

## 21. Corrections after the pre-merge review (2026-12-16, moon-sites2-lead-1216; WebUI gpt-sol reviews bb35a42e and e36dc94b)

- **5946 is development-exposed.** "Unspent" in section 20 means only that no score residual was computed. Its pixels were marked, fitted over 120 assignments and used to derive the score points, so any later case on 5946 is not a fresh holdout.
- **Sign of the planar-fit normal.** In [`2026-12-15-b009-planar-fit-5946-proposal.json`](../benchmarks/results/2026-12-15-b009-planar-fit-5946-proposal.json) `normal_cam` is the panel's inward (-y) normal, not the outward one, so `normal_cam` has the wrong sign and `facing_camera` cannot be relied on. Costs, distances and the angle to the view axis are unaffected. The script is corrected; the stored result is left as it was run.
- **Solver convergence.** The script does not require solver success. A rerun that did require it changed 26 of 360 assignment rows, none in the lowest cost (to 0.001 px^2).
