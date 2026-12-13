# Second surface and reflector visual-fidelity pass

13 December 2026 · agent implementation and independent agent review

[Visitor comparison](../visual-fidelity.html) ·
[Capture manifest](../visuals/2026-12-13-v2/manifest.json) ·
[Reflector revision](../apollo11-lrrr-construction-v2.md) ·
[Assumptions](../assumptions.html#surface-material-v2)

**PR and integration receipt: PENDING — replace with the dedicated PR and its
final review/CI/merge/publication receipt after observed completion.**

## Checkpoints and scope

| Checkpoint | Identity |
| --- | --- |
| Branch | `feat/surface-reflector-fidelity-v2` |
| Starting main | `fb883a534f903869f113ea57c20d6b01b0338e4c` |
| Starting tree | `5a683a864820efc139e7c90c97cab86cb18a221a` |
| Final rendering source checkpoint | `8ff3cea3105897b252d07bd6eb3d76e999c3eb51` |
| Rendering source tree | `e1671854c0ff7018df6ff5eb5cc31e4ff01484c7` |
| Exact final reviewed head / full CI | Pending final documentation, review and workflow |
| Final main / merged-main CI / Pages | Pending integration and publication verification |

The rendering lineage retains `5d2b942` and `d3d8f1d` before `8ff3cea`.
The starting checkpoint was verified remotely: PR #21 merged, its main workflow
passed, and no open PRs remained. This bounded contribution changes surface
appearance and one artifact. Human coordination, retrieval evaluation, wider
archive research and photographic calibration remain separate work.

## Visible improvement and evidence boundaries

At 13 cm camera height, the starting material showed faint regular bands from
its mirrored photographic crop. A deterministic blend of four translated
samples now reduces that repetition at fixed world coordinates. Ground and
footprints retain the adopted **66 × 53 mm** registration, existing fine-detail
fade and uncalibrated bump strength. The final implementation confines the
blend to resolved fine detail; the aggregate layer retains its original single
sample, and unresolved fine samples are omitted. No grains are enlarged and
no geometry, contact mechanics, dust transport, mass or deposition kernel changes.
Convex blending reduces contrast; the original crop transform and measured
height/reflectance remain unknown. See the [surface record](../../data/models/surface-appearance-v2.json).

Reflector v2 replaces the solid slab and raised closed holders with a perforated
front, **100 separate open retainer mouths**, inward-facing wells, recessed
optical proxies and separate mount-ring planes. Internal webs and a diaphragm
remain covered by side/rear insulation. The source front lightening holes were
plugged, so an exposed lattice would be inappropriate. Four rear pads connect
to the illustrative stand; the old floating decorative carry-bar is omitted.

The existing EASEP, SP-282 and SP-214 scans were rehashed and freshly inspected.
Their identities match the register. No drawing or photograph was scaled.
Source-supported topology is separated from illustrative dimensions and finish.
**The source's approximately 101.6 mm web depth and 88.9 mm spacing remain known,
unapplied constraints.** The working model uses 60 mm depth and about 83.64 mm
rib spacing to retain its panel frame and clearance. Nominal outline, all 100
optical-center X/Z coordinates, adopted pitch, mapped location and attitude
remain unchanged. Exact finished dimensions and visible-mouth/optical datums
stay unknown; the nominal half-diameter relation does not determine full bore
depth or an exact visible rim. This is a partial construction revision.

## Historical evaluations and verification contract

B008's source, images, annotations, operator, protocol and results remain
unchanged. Authenticated archival execution reproduces its original constructor
and all 16 indeterminate comparisons. The previous complete v1 correspondence
is retained in [its historical record](../../data/models/apollo11-equipment/lrrr-v1-correspondence.json).
Contract **2.0.0** authenticates that historical equality and separately checks
live v2 construction; archival reproduction supplies no validation of revised
geometry. The dated audit also executes its authenticated original source,
without a skip.

Live checks exercise all 100 actual openings, optical faces and cavity walls,
covered structure, preserved transforms/layout, finite geometry, four contacts,
flat/uneven terrain and the actual mapped terrain. Deliberate cap, shift,
raised-optic, floating-foot and malformed-dimension mutations must fail.
Reflector geometry is 24,888 triangles in 25 mesh objects, with repeated parts
instanced. The 30,000-triangle bound applies only to explicit reflector v2;
other equipment retains 15,000.

Frozen retrieval inputs, development fixtures, human-review packet and sealed
sample preparation remain intact. Current knowledge provenance is refreshed
without changing the 21 claims' scientific/search fields. Artifact-history
rules, Eagle/flag geometry, mapped locations, ephemerides, thermal behavior,
existing films and captions retain their definitions.

## Captures, movement and rendering cost

The new evidence set comprises **21 raw before/after pairs**, retaining PR #21's
six images and manifest unchanged. Each pair matches position, orientation,
field of view, simulation UTC/illumination, viewport, pixel ratio and exposure.
Lower-Sun conditions use 21 July 1969 at 18:00 UTC; higher-Sun conditions use
25 July at 18:00 UTC. Source-response and PNG SHA-256 values bind the records.

Nine camera positions move laterally in 5 mm steps over 40 mm. Exact camera
returns and desktop returns after narrow/coarse-pointer emulation are recorded.
The 4096/2048 shadow budgets remain. This is qualitative movement and viewport
inspection using functioning Chromium/ANGLE SwiftShader, with accessible static
comparisons; it is not real-device performance evidence. Footprint-boundary
appearance, finite shadow-map detail and unresolved subpixel contrast remain
limitations.

Completed software draws measured with a pixel-readback barrier were approximately
533→743 ms for macro soil, 575→647 ms for the close reflector, and 593→565 ms
for the walking reflector, baseline→candidate under matched conditions. CPU
submission is recorded separately. Readback/scheduling overhead and software
rendering prevent interpreting these values as GPU animation frame rates; the
walking difference is not a general speedup claim.

## Review and completion gate

Separate agents reviewed source interpretation, geometry, archive preservation
and the revised contract. Identified coplanar rib/diaphragm edges were inset to
the cover interior; duplicate caps were removed. Actual thin surfaces cast
shadows from both sides. Review of material cost led to the final fine-only
blend and explicit completed-draw timing. These are agent reviews, not human
metrology or photographic adjudication.

All 21 final pairs and actual loaded input hashes are authenticated against
`8ff3cea`; the six first-pass PNGs and their manifest retain their original bytes.
The full required workflow on the exact final reviewed head, PR integration,
merged-main CI/Pages and published-byte checks remain completion gates. Record their observed
identities in the PR receipt before marking publication complete. Live targets:
[comparison guide](https://uwarring82.github.io/moon-twin/docs/visual-fidelity.html)
and [higher-Sun reflector](https://uwarring82.github.io/moon-twin/surface.html?mode=replay&time=1969-07-25T18:00:00Z&feature=lrrr).

Remaining scientific work concerns flight-effective finished dimensions,
complete pallet/ground datums and calibrated optical/photographic observables.
Issues #1 and #11 retain their broader unresolved objectives.
