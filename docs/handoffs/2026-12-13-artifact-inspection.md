# Direct artifact inspection · 13 December 2026

## Request and starting point

Ulrich requested that the Hasselblad and other artifacts be directly viewable
in the exploration space. Work started from verified main
`97516eecb3ff67b8bc360b949af0e7eab585da8c`, after PR #22's surface/reflector
revision. Branch: `feat/direct-artifact-inspection`.

The rendering/source checkpoint is
`bbcd5445a7546c5d5546ee8b00a97f3deb8a6717`, tree
`6803bcdee533535ed6c7ffefd0c4ae896e40dba7`. It is byte-identical to local
implementation checkpoint `d49655b6f7ce8528485f1d1caaf367835fc45977`.
Later commits refresh current knowledge provenance, FAIR exports and this
handoff. The pull request records exact final-head CI, integration and
publication receipts; this source checkpoint alone is not a full-workflow claim.

## Visitor behavior

**Inspect artifacts** is available directly over the landscape and through
the site panel. Six reference views share the existing canvas and renderer:

- Hasselblad lunar-surface Data Camera, body and lens without a film magazine;
- Westinghouse TV camera and tripod;
- current v2 laser ranging retroreflector;
- Passive Seismic Experiment Package;
- standing flag reference;
- Eagle descent-stage derivative.

Drag, touchscreen pinch, wheel, buttons and keyboard arrows/+/- provide orbit
and zoom. Reset restores the default framing. Return/Escape restores the
surface viewpoint and a visible focus target. The URL `artifact` parameter
supports direct links and updates when switching; the separate mapped
`feature` parameter is preserved until the visitor chooses another location.

The inspector is a separate reference scene with fixed display lighting. Each
object is fitted independently, so visible size is not a common scale. It
does not add anything to the historical landscape. Existing instruments use
their unchanged constructors on flat support; Eagle is copied without changing
shared geometry/material bytes. The scene clock runs independently, including
Now and replay. Historical transitions retain pending surface shadow updates.
Only objects with an existing mapped point offer **Visit mapped location**.
That action does not change the selected UTC.

## Hasselblad evidence and limits

The manufacturer and NASA-hosted transcription of its 1969 media identify
the silver lunar-surface HDC, Biogon 60 mm f/5.6 lens and rear Réseau plate.
This is distinct from the black 80 mm cabin Hasselblad, television camera,
stereoscopic close-up camera and returned 16 mm data-acquisition camera.
Body/lens disposition and returned film magazines are distinguished.

The original procedural model has no fitted magazine and no lunar position,
physical scale or historical interval. All mesh dimensions are explicitly
arbitrary display-relative ratios. The 60 mm optical focal length does not
determine barrel length. Exterior details, Réseau motif, materials and default
orientation are schematic. No as-flown dimensional reconstruction, photographic
fit, disposal pose or later condition is claimed.

[Manifest](../../data/models/hasselblad/manifest.json) ·
[Technical reference](../hasselblad-reference.md) ·
[Visitor explanation](../apollo11-equipment.html#hasselblad) ·
[Assumptions](../assumptions.html#artifact-inspection).

The two inspected ALSJ reference images are identified by URL/hash/byte length
and rights note. Their pixels are not copied or rehosted. The NASA static image
endpoints failed; the working Apollo journals mirror supplied the inspected
bytes. Exact dimensions and complete camera inventory reconciliation remain
future work.

## Independent review and corrections

A separate agent audited inventory/source constraints before implementation,
then independently reviewed the source, source photographs, scientific
qualifications, resource sharing and historical separation. This is agent
review, not human adjudication or independent physical validation.

It found two demonstrated defects, both fixed and independently rechecked:

1. Crossing touchdown during inspection consumed Eagle's shadow invalidation.
   The pending change now survives until the next surface render. The corrected
   return image matched the independently forced refresh byte-for-byte.
2. Mobile Escape dismissed inspection beneath an open site panel. It now
   dismisses the foremost panel first, preserving inspection and visible focus.

Dedicated browser regressions cover both. No remaining blocking source,
scientific or scene-separation finding was reported after the fixes.

## Verification and preservation

The complete local nonbrowser workflow passed **140 Python tests and 138 Node
tests, zero failures/skips**, deterministic source/FAIR exports, frozen
reproductions, media inspection and publication links. Seven new Node tests
check camera evidence/geometry, absence of invented physical scale/placement,
catalogue mapping, independent normalization, fitting/reset and optional input
outages. The independent reviewer also ran 24 focused tests and separate
Chromium probes of the two corrections.

The complete local Chromium/SwiftShader workflow passed during implementation:
desktop/phone guides and evidence, no-WebGL and JavaScript-disabled routes,
all six rendered artifacts, orbit/zoom/reset, drag/keyboard operation,
390 × 844 and 740 × 430 layouts, original surface-view restoration, deep links,
mapped visits, context-loss fallback, the three films and captions, source
observations, historical transitions, Sandbox and production soil sampling.
The two final correction regressions were added afterward; full CI on the
final published head is the integration gate. Screenshots are retained in the
workflow's browser-check artifact. Phone viewport/touch emulation is not an
on-device Safari test.

Existing equipment constructors/manifest, positions, history registry, physical
parameters, textures, GLBs, archived visual comparisons, B008, frozen retrieval
materials, human-review packet and sealed-sample preparation are unchanged.
All 55 existing knowledge evidence excerpts were checked against the baseline
and remain supported. Fifty-three selected evidence targets are identical;
two whole-file assumptions references include the new isolated section.
Only the current source revision and applicable file hashes are refreshed;
the 21 claims' scientific/search fields stay unchanged. No new retrieval
evaluation, optimization or human judgment is introduced.

## Next bounded work

Obtain mission-specific camera dimensions and reconcile the body/lens inventory
before advancing beyond the schematic Hasselblad. Final position and discard
pose need independent evidence; a reference viewer does not supply them.
The wider unresolved objectives in issues #1 and #11 remain open.
