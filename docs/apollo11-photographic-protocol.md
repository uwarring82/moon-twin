# Apollo 11 photographic comparison protocol

Case **B008**, protocol revision 2 · 12 December 2026

This increment measures how the existing laser-reflector array layout agrees with features in one archived Apollo 11 photograph, after registration using three visible panel corners and one aperture centre. It produces an executable **same-photograph diagnostic**. Its result cannot establish an absolute position, a camera pose, or the physical accuracy of the entire landing-site reconstruction.

The machine-readable contract is [B008](../benchmarks/cases/B008.json). B003 remains reserved for the terrain comparison already described in the [benchmark design](../benchmarks/README.md).

### Pre-result amendment

The [initial protocol freeze](https://github.com/uwarring82/moon-twin/commit/1281088885e2f9f480b6147d712f618d7753c6db) selected four outline corners. Subsequent source-visibility review, **before any numerical fit or residual**, found the far/top corner insufficiently localized: shadow and adjoining hardware prevent a defensible direct pick. Revision 2 retains that corner as missing and replaces its calibration role with the clearly visible aperture `r4-c2`. That aperture was not among the sixteen frozen checks; those checks and the production geometry are unchanged. The amendment is committed before evaluation and its revision is recorded with the annotations and report.

This changes the scope of registration. It is now conditional on the production position of one aperture as well as three outline corners. The homography can absorb a discrepancy at that aperture, so its fitted position cannot also validate the array. This declared change avoids presenting an extrapolated panel corner as a measured image feature.

## 1. Freeze the model and the feature roles

The production baseline is commit `b8a71a3fdabc292376560871d6e0a5e8ec5c7f44`. The case fixes SHA-256 hashes for [the equipment renderer](../explorer/equipment.mjs) and [its numerical evidence manifest](../data/models/apollo11-equipment/manifest.json). Neither reflector pitch, margins, panel dimensions nor individual aperture positions may change during this baseline evaluation. The numerical comparison must extract the actual renderer's aperture centres rather than recreate an independently hard-coded grid that could drift from the displayed model.

Before calculating residuals, commit this protocol, the selected image, and the feature-role contract. Then retain the manual image annotations before the first numerical result. Keep the resulting source and annotation hashes with the report. Source inspection is manual and nonblind: the image has already been viewed qualitatively. This is a prospective freeze within the repository, not a registered blind study or a claim that the photograph was unknown to earlier model development.

The source is NASA photograph **AS11-40-5952**, retained as unchanged [NASA/JSC image bytes](https://eol.jsc.nasa.gov/DatabaseImages/ISD/highres/AS11/AS11-40-5952.JPG). The [fixture manifest](../benchmarks/fixtures/apollo11-photographs/v1/manifest.json) records the acquisition, native image dimensions, hash and provenance. All measurements refer to the full 4400 × 4600 pixel source, with no crop, rotation or resampling applied to the numerical reference. A cropped or enlarged inspection view must map picks back to the native coordinates; it must not become an undocumented replacement source.

| Features | Role | Selection fixed before evaluation |
| --- | --- | --- |
| Three visible outer panel corners and one aperture | Calibration | `panel-u1-v0`, `panel-u1-v1`, `panel-u0-v1`, and aperture `r4-c2` |
| Far/top panel corner | Missing original calibration candidate | `panel-u0-v0`; no measured image coordinate and no contribution to fitting |
| Sixteen aperture centres | Same-image checks excluded from the fit | Cartesian product of rows **0, 4, 5, 9** and columns **0, 4, 5, 9**, indexed from zero |
| AS11-40-5950 | Reserved from this numerical fit and result | No points from this image enter the current homography or residual summary |

The selected centres sample the outer margins and both sides of the central row and column boundaries. This makes a nonuniform spacing pattern observable without measuring every element. An obscured or ambiguous selected centre stays in the inventory as `image_px: null` with a reason; it is not replaced by a feature that happens to agree better. Preserve large residuals and report them. A later correction to a mistaken correspondence requires a new annotation revision and an explanation, with the original retained.

## 2. Record what the pixels mean

Pixel coordinates are continuous coordinates in the native scan: x increases to the right, y increases downward, and the centre of its upper-left pixel is `(0, 0)`. Record each point's ID, role, image coordinates, picking method and any visibility limitation. Pick the image features without a projected model grid or residual overlay. The panel corner names define the declared order in this scan; they do not assign lunar north or a surveyed camera attitude.

The manual centres are estimates of visible aperture centres. They need not be the exact perspective projections of physical three-dimensional corner-cube centres: aperture depth, oblique viewing, shadows and the appearance of an ellipse can affect the pick. Pixel-coordinate increments are not a measured picking uncertainty. No repeated-observer or repeated-pick variance is presently available, so standard uncertainty and covariance remain explicitly `null`.

## 3. Use a limited, explicit observation operator

Transform the renderer's actual corner-cube entrance centres into its array-panel frame. From its local coordinates `(x, y, z)` and nominal panel dimensions `(W, D)`, define

\[
u = x/W + 1/2, \qquad v = z/D + 1/2.
\]

Retain local y and the aperture-plane offset in the result. The current diagnostic projects all these positions onto a common panel plane. The renderer's raised entrances and the photographed panel outline are not established to be exactly coplanar; flattening affects both the aperture calibration control and the checks. It is an approximation, not an inferred camera calibration. Resolve the calibration aperture's coordinates from the same extracted production instances as the checks.

Fit one planar homography using **only the four revision-2 controls**:

\[
\lambda\begin{bmatrix}p_x\\p_y\\1\end{bmatrix}
= H\begin{bmatrix}u\\v\\1\end{bmatrix}.
\]

The fit has eight projective degrees of freedom. Four nondegenerate point correspondences determine it, so their small numerical residual verifies interpolation and solver behavior; it does not validate the array. Use coordinate normalization and a rank-checked numerical solution. Missing controls, nonfinite values, degenerate geometry or projection through a singular denominator must produce an explicit invalid or indeterminate comparison, never a substituted identity transform or zero residual. The projection of the missing fourth corner may be displayed as an extrapolation from this fit, clearly distinguished from an image measurement.

Project the sixteen fixed production centres through that homography. Do not optimize the array pitch, central spacing, margins, individual points or lens distortion against these checks. A free homography absorbs panel scale, aspect ratio and perspective. Consequently, this case assesses **relative internal layout conditional on the three corner controls and one modeled aperture**, while leaving absolute dimensions, aspect ratio, height, metric camera pose, lunar yaw and terrain registration unvalidated. Error in the aperture control's modeled position can influence every check prediction; a zero residual at that control cannot validate its position or the array pitch.

## 4. Report signed residuals and coverage

For each measured check, report prediction minus annotation:

\[
\boldsymbol{r}_i=(\widehat p_{x,i}-p_{x,i},\widehat p_{y,i}-p_{y,i}).
\]

Keep the x/y components as well as the Euclidean magnitude. For the N measured checks, report the mean signed residual, radial RMS

\[
\mathrm{RMS}=\sqrt{\frac1N\sum_i\|\boldsymbol r_i\|^2},
\]

and the maximum magnitude. The radial RMS uses N, not 2N. Calibration and check summaries remain separate. Always include expected count, measured count, missing IDs and reasons; a reduced sample must not look like complete coverage. If no check is measurable, residual summaries remain null.

For display-size comparison, optionally divide the pixel RMS and maximum by `normalization_length_px`: the arithmetic mean of the two projected unit-panel diagonal lengths. Call this a **fraction of the projected panel diagonal**. It is not a metre-scale error, a positional covariance or a physical acceptance criterion.

The report should identify the exact source image, annotations, case, production files and executable comparison code by hash, together with the source commit, working-tree state and runtime. It must preserve the baseline when a later refinement is evaluated.

## 5. Separate a working comparison from validated accuracy

There is **no physical acceptance threshold** for this first case. Do not derive one from the observed residuals, interpret a solver tolerance as measurement uncertainty, or assign a photographic pass verdict because the computation succeeds. A valid execution means that input integrity, feature roles, numerical construction and coverage accounting passed their checks. Physical accuracy remains **indeterminate**.

The uncertainty record retains explicit unknowns for manual picking, film/scanner geometry, lens distortion, the common-plane approximation, homography covariance and combined uncertainty. All check residuals depend on the same four controls and are therefore correlated. Unknown terms cannot be replaced with zero or combined in quadrature. A visible discrepancy may reveal a weakness in the modeled array, but an attribution to a particular physical parameter requires further evidence.

AS11-40-5950 is unused by this fit; it is not certified independent of the wider model. The [published Apollo 11 photogrammetric analysis](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11Photogrammetry.html), already used for other equipment dimensions, drew on mission imagery including this view. The current frame and earlier source illustrations may also share observational ancestry. Excluding feature centres from this one fit provides a useful diagnostic without removing that dependence.

After this result, any array refinement belongs in a separate, documented model revision. Record its hypothesis and evaluation rule before fitting, preserve this baseline, and reserve additional comparison evidence with its ancestry stated. These now-disclosed image features become development evidence. Whole-photo, three-dimensional, shadow, radiometric and independently held-out observational validation remain open work.
