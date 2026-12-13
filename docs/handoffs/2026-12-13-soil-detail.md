# Detailed lunar soil · 13 December 2026

[Visible comparison](../visual-fidelity.html#surface-v3) ·
[Parameters and evidence](../../data/models/surface-detail-v3.json) ·
[Assumptions](../assumptions.html#surface-detail-v3) ·
[Raw comparison record](../visuals/2026-12-13-soil/manifest.json)

## Scope and identities

The user requested substantially more detailed soil rendering. Starting main
`97516eecb3ff67b8bc360b949af0e7eab585da8c` already contained merged PR #22.
Its walking-height comparison was nearly featureless: that revision reduced
texture repetition but added no resolved surface geometry.

This contribution is on `feat/detailed-lunar-soil`. The rendering and capture
harness checkpoint is `0b9b9f301819ae7fe49816aa2c605751f10deb73`, tree
`1bf547373f05c7c94cd7bfab1826da6114516ac2`. The images retain that exact rendering
checkpoint, separately from the publication integration described below. The PR conversation for this branch
records final review, exact-head CI, integration and publication receipts; this
handoff identifies the rendering checkpoint separately from those completion
steps. Contribution history is to be preserved on integration.

## Publication integration

After the user authorized merging and publication, remote main had advanced to
`16609b8588ecdd338ad461c516b439e6da84f4b0` through PR #23's direct artifact
inspection. Merge checkpoint `02f212b3bf788b5d4d3770867a567c5d5101ce89`
preserves both contributions. Its combined assumptions are the new knowledge
provenance baseline; the 21 claims retain their scientific and search fields.

The final scene retains the inspector's early return and pending historical
shadow invalidation, and calls both inspector resizing and fragment viewport
updates. Soil and footprint preparation resumes on returning to the surface.
The original soil material, fragment implementation and all 15 matched image
pairs remain unchanged. The integrated scene's new inspection control flow is
covered by the combined full browser workflow; the earlier captures continue
to identify their original source rather than claiming capture from this merge.

## Published identity mapping

The connected GitHub account created the published commits because the local
Git transport had no write credentials. Each uploaded blob and complete tree
was checked against the reviewed local Git object. Commit metadata differs;
the file trees, commit sequence and ordered merge parents are preserved.
The comparison manifest and current knowledge provenance now use the published
equivalents. Raw captures, images and historical frozen records are unchanged.

| Reviewed local commit | Published equivalent | Identical tree |
| --- | --- | --- |
| `a34b7ab84ef12975bf96316c5c1023262458e735` | `0b9b9f301819ae7fe49816aa2c605751f10deb73` | `1bf547373f05c7c94cd7bfab1826da6114516ac2` |
| `be90f975bc00827d3f184a8dfbd32609b54e807f` | `360d1e81be3f9fbfce8782eda6ba0d8f28a3eb1c` | `d8cfcb801a55d01835d65ad7b4e590d4fa3e2029` |
| `03584e50fa662cdf425df4058c1bf64f3ce464b3` | `3c45d31131e5fcfad9d0e0576ccbc5197d1fbac4` | `283a830d390e77409dad138f6a1ce4164c74be50` |
| `0306356170052d01fed33f2859148a5e48548c16` | `02f212b3bf788b5d4d3770867a567c5d5101ce89` | `18cd1c9119130be17bf2360da058bfcecbee1fd1` |
| `e779f509bce1e6bd65edfeae464a977ab4e4130d` | `f64adef05e8d83c39808c6f75ac67efaa21db4ab` | `ec9fa7d51c4e7353c9ad89f4a800f5d4ba5a6780` |

Independent review of the integrated local checkpoint found no blocking issue.
Its complete local checks passed 140 Python and 147 Node tests. The final PR
review and CI must additionally verify the published identities and full
Chromium/WebGL workflow before integration. This mapping does not reinterpret
the archived captures as images of the later artifact-inspection merge.

## What changed

Four rotated, world-coordinate noise fields add analytic shading slopes at
18 cm, 4.7 cm, 1.1 cm and 2.4 mm cell intervals. Their virtual height coefficients
are 1.5 mm, 1.1 mm, 0.22 mm and 0.045 mm. These are illustrative normal fields,
not measured topography or displacement of the terrain mesh. Each band fades
with the actual projected pixel footprint; unresolved bands skip their work.
The existing photographic crop and adopted registration remain unchanged.

The shared material also covers footprint meshes, retaining the existing
packing adjustments. An independent visual review of an initial preview
recommended reducing the broadest coefficient from 2 to 1.5 mm to avoid a
rounded, rippled appearance. That refinement and the finest band are present
in the recorded final renderer.

One instanced mesh supplies 3,888 sparse, partly buried irregular fragments,
77,760 triangles in a rolling 9 × 9 m window. Most nominal radii are 1–4.5 mm;
4% are 4.5–7.5 mm before shape and aspect factors. World-cell seeds preserve
locations when cells enter or leave the window. Fragments collapse into their
buried centres over 2.5–3.5 m camera distance and 1.7–0.7 pixels of projected
bounding diameter. Existing larger rocks remain unchanged.

Fragment placement follows the current ground, including Sandbox relief.
Neither the terrain function nor regolith mass, height or cover arrays are
changed by this display layer. Fine fragment collision and boot-driven clast
motion are not simulated. Fragments receive illumination and existing shadows;
individual cast shadows are omitted because the present scene shadow map and
18 mm normal bias do not resolve them. Aerial views omit the draw, but the
CPU-side window can still rebuild as the camera travels.

## Scientific basis and limits

The new source is Greenwood et al., NASA TM X-58077 (1971), printed pp. 2–3,
PDF pp. 4–5. Inspected PDF SHA-256:
`e0b850c1f7f5570064d10e9a592d201b2c4aa1aba883670eb39ffbb7b0e17d4c`.
The source record retains its URL, byte length, locators and scope.

Those selected stereo closeups show a generally smoother fine matrix with
partly buried fragments up to approximately 1 cm, and disturbed aggregates
up to approximately 2.5 cm. Exact photograph locations are uncertain. The
72 × 82.8 mm full camera field and approximately 85 µm resolution do not
re-register the inherited 66 × 53 mm display crop. Sample 10084's fine fraction
likewise does not prescribe a centimetre-fragment population.

The sources motivate the distinction between fine matrix and resolved
fragments. They do not measure our density, noise spectrum, amplitudes, shape
recipe, reflectance or burial. Registered microtopography, calibrated
photometry, microscopic self-shadowing and device performance remain open.

## Comparisons and verification

Fifteen unmodified before/after pairs retain the same cameras, field of view,
viewport, pixel ratio, simulation UTC, illumination and exposure. They include
walking height, 13 cm macro and grazing views, a higher-Sun macro, a deterministic
Sandbox footprint, two portrait views, lateral movement, an exact camera return,
and two cameras 2 mm apart on opposite sides of a streaming-cell boundary.
The manifest binds every loaded source response and PNG to retained Git objects.
All previous comparison images and manifests remain byte-identical.

Seven warmed static draws per camera are timed with a one-pixel readback
completion barrier. CPU submission and completed draw plus readback are kept
separate. These SwiftShader samples include browser scheduling/readback overhead
and exclude cell-rebuild/shadow-refresh spikes during walking; they are not
hardware frame rates or measured walking performance.

In this run, completed static-draw means before → after were 500 → 926 ms
for desktop walking-height soil, 744 → 778 ms for macro soil, 410 → 425 ms for
portrait walking soil, 588 → 688 ms for portrait close soil, and 1182 → 1186 ms
for the Eagle overview. These are software-renderer observations with the
limits above; no hardware speed or smooth-motion claim follows from them.

The new WebGL tests execute the production shader and check analytic gradients
against finite differences, signed-cell continuity, resolution filtering,
deterministic returns and response to lighting. Instanced-geometry tests check
finite size/coverage, exact world-coordinate returns, sloped-ground embedding,
bounded resources, actual Sandbox reseating and unchanged soil arrays. The
browser smoke test requires the new detail layer and runs both sampler and
relief checks. Image provenance and old scientific/visual evidence are checked
by `tools/check_soil_visuals.mjs`.

Independent source/visual and implementation reviews found no blocking issue
at the rendering checkpoint. The final visual review inspected all requested
lighting, portrait, movement and cell-boundary frames, verified an identical
camera-return hash, and noted residual soft procedural waviness as an aesthetic
limitation. These are agent reviews, not human metrology. The final review and
CI evidence in the PR determine whether this checkpoint has completed publication.

## Preservation and next work

Survey terrain, footprint mechanics, dust transport and deposition kernels,
all artifact geometry/history, ephemerides and thermal calculations retain
their earlier definitions. Frozen retrieval materials, human-review and
sealed-sample preparation are unchanged. Current knowledge provenance is
refreshed without changing the existing claims' scientific/search content.
The remaining scientific objectives in issues #1 and #11 stay open.

The useful next rendering checkpoint is measured performance on an actual
phone and GPU, followed by any justified optimization. Physical refinement
needs registered stereo microtopography and calibrated reflectance; increasing
procedural detail alone does not establish accuracy.
