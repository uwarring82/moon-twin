# Surface and artifact fidelity

13 December 2026 · requested by Ulrich · agent implementation and independent agent review

## Scope and source checkpoint

The requested contribution improves the visible lunar surface and Apollo 11
equipment using the existing evidence base. Work began at reviewed main
`60344ab09a68e0bef83244cba04522d750923fd6`. The later audit-publication record
`6e9fcb9` was integrated. The source checkpoint published through the connected
GitHub API is `21d1539a4a33068e78ce526a8bc550c0d608d57e`, with a tree identical to
local implementation `059373d`. All recorded rendering/source hashes match it.
The later reviewed main `19ba2b443e23e3d1dc1703e2b1df2927f4e0d7a0`, including
PR #19's human-review preparation, was integrated while preserving its files.
Its subsequent review/publication record at `d64f1fdd2b9bede2ee045cc2528084c480d52cfa`
is also retained. The final publication commit keeps the source checkpoint and
that latest reviewed main as parents.

[Visitor comparison](../visual-fidelity.html) ·
[Equipment guide](../apollo11-equipment.html) ·
[Model manifest](../../data/models/apollo11-equipment/manifest.json) ·
[Assumptions](../assumptions.html#optics)

No new photograph is selected, annotated or fitted. Eagle, the flag and the
reflector geometry are preserved. Artifact timing, mapped positions, physical
transport, ephemerides and thermal calculations keep their existing rules.
Issues #1 and #11 retain their unresolved objectives. The merged PR #19 packet
remains pending actual human review and a separately collected sealed sample.

## Surface and dust

Ground and footprint tiles share the inherited 66 × 53 mm crop scale. Its exact
original crop transform is not retained. At that adopted scale, 384 × 308 texels
represent approximately 0.17 mm per texel, insufficient to resolve the finest
soil. The source-context comparison is the specific sieved submillimetre soil
10084 allocation, not an observed distribution at every scene location.

The material's bumpScale coefficient changes from 0.008 to 0.00018. Three.js
uses it as an uncalibrated shading strength; it does not displace vertices or
specify a physical grain height. Fine/aggregate detail fades with projected
pixel footprint, and texture mipmaps and anisotropic filtering support
minification. The original seeded rock sites remain, with an illustrative
recipe favoring smaller and more embedded clasts. These are not surveyed rocks.

Dust glyph radii change from 1.5–4.5 mm to 0.15–0.50 mm. The independent
21–27 mm deposition kernel, random sequence, launched mass, velocities and
contact solver remain unchanged. Production-instance tests check glyph size
and return of transported mass to the soil. Footprint relief still comes from
the existing millimetre-grid mechanics; no granular contact simulation is added.

Directional shadow coverage and bias retain their existing settings. Larger
fine-pointer views use a 4,096-texel budget; narrow/coarse-pointer views retain
2,048, capped by hardware. Resize reallocates the map and invalidates rendering.
A trial with reduced coverage clipped distant shadows; reduced biases produced
self-shadow artifacts. Neither trial setting entered the final renderer.

## Equipment and primary evidence

The Westinghouse camera now follows the tapered housing outline in fig. 2-2,
with source-described white top, reflective sides, rear strap and cable grip.
The compact lunar-day lens uses a nominal family envelope, with the unresolved
manual/flown part-revision equivalence explicitly retained. Tripod dimensions,
small features and reflectance remain display choices.

PSEP now shows a covered sensor, connected thermal brim, central-station frame
and thermal bag, white supported-helix antenna with ground plane/skirt, and
three panel bays per solar wing. Nominal component envelopes are separate from
uncertain assembly datums and deployment attitude. The cell count is constrained;
the 30 × 14 layout, flexible drape, 3 mm overlap, folds and finish are illustrative.
The previously imported photogrammetric wing outlines remain unchanged.

The equipment reviewer downloaded and rehashed the Westinghouse scan:
3,877,766 bytes, SHA-256
`cf0a73549df5e41575a9d6c474c43a5b55951c521cfafd464da62fe6b7166cb1`.
Relevant pages were freshly rendered and inspected. The EASEP-MT-01 scan was
reused and independently rehashed: 7,633,326 bytes, SHA-256
`5976772a56fec480afa1442d9caa49d2c024c9bc326fbb80f48dbada481a6dc9`.
Tables 2-1, 2-2 and 2-14, antenna description and handling illustration, and
shroud construction were inspected. The handling-model pin was excluded.
No source scans are redistributed by this contribution.

Root review checked the source-boundary wording and rendered shapes, and
requested the continuous shroud-to-plate connection. Separate surface and
equipment agents reviewed each other's work. A separate integration reviewer
found the bumpScale units error; its name and documentation were corrected
before the source checkpoint. Review is agent scientific/software review,
not human metrology or human retrieval adjudication.

## Preservation of the original comparisons

The required assumptions update changes a file whose whole-file hash supports
existing knowledge claims. The current knowledge corpus is re-pinned to source
checkpoint `21d1539` after reviewing the unchanged excerpts. Only provenance
hashes and source URLs change: all 21 claims' titles, statements, keywords,
aliases, applicability, uncertainty, limitations and assessments remain identical.
No retrieval algorithm or development fixture is changed, and the exposed
questions are not evaluated against the maintained live index.

`tools/reproduce_frozen_retrieval.py` reconstructs the original preregistered
corpus from `ae96b190250e991e8b754f12482ceffafae3254e` in an isolated temporary
snapshot. The unchanged evaluator authenticates its inputs and reproduces the
retained result. Current gold, code, development fixtures and result must match
their original bytes. Missing immutable Git history fails explicitly. This
preserves the original 28 production no-matches and its qualifications; byte
identity does not prove historical blindness or independent human adjudication.

The `--human-review` route preserves PR #19's separately reviewed preparation.
It authenticates all 17 original packet/sealed-preparation files against
`19ba2b443e23e3d1dc1703e2b1df2927f4e0d7a0`, restores the 14 cited and source-check
files from the original freeze, and runs the unchanged worksheet generator with
`--check` in the isolated snapshot. Both the 28-case production worksheet and
four-case synthetic worksheet reproduce exactly. The new main's sealed-sample
checks remain in CI. No worksheet, original generator, human judgment, sample or
commitment is changed by this visual contribution.

The B008 operator similarly freezes the entire equipment source and manifest.
Unrelated TV/PSEP revisions must not silently replace those bytes. The original
case, operator, protocol, annotations, images and results remain unchanged.
`tools/reproduce_frozen_photographic.mjs` restores the exact source recorded by
the retained result, `c5d05b14a3c221d5082608fa5e6e17346934b37f`, and reproduces
the entire B008 case and every recorded input/code hash. It authenticates the
result against reviewed main `60344ab`.

Separately, it compares the live LRRR specification, actual geometry buffers,
topology, instances, materials, transforms and all 100 extracted apertures with
that constructor on flat and uneven ground. Both match. A passing archival
reproduction leaves the 16 photographic comparisons **indeterminate**. The
original historical audit's whole-file correspondence check explicitly skips
after unrelated container drift; it is not presented as a check of revised
equipment. The new equivalence check provides the relevant live evidence.

The direct default/B008 benchmark command retains its strict integrity failure
on the newer source containers. Current B001/B002 commands and the new archived
reproduction routes are documented separately. No integrity gate is relaxed.

## Visual evidence and reproduction

The comparison page retains matched-camera before/after images. The
[capture record](../visuals/2026-12-13/manifest.json) includes screenshot hashes,
actual loaded source hashes, UTC, cameras and viewport information. Baseline
provenance distinguishes retrospectively verified source identity from fields
not originally recorded. These screenshots assess implementation and appearance;
they do not quantify agreement with a lunar photograph.

Use the full Git history, Python 3.9+, Node 24 and a functioning Chromium build:

```sh
python3 -B tools/build_knowledge.py --check
python3 -B tools/check_knowledge.py
python3 -B tools/check_frozen_retrieval.py
python3 -B tools/reproduce_frozen_retrieval.py
python3 -B tools/reproduce_frozen_retrieval.py --human-review
python3 -B tools/check_sealed_sample.py
node tools/reproduce_frozen_photographic.mjs
node --test tools/check_*.mjs
python3 -B tools/check_fair.py
python3 -B tools/check_publication_links.py
python3 -B tools/check_publication.py
node tools/smoke_browser.mjs http://127.0.0.1:8000/
node tools/capture_visuals.mjs http://127.0.0.1:8000/ /tmp/moon-visuals
```

The full workflow also runs the science, observation, metadata, site-import,
transcript and frozen-evaluation tests listed in `.github/workflows/publish.yml`.
After integrating the reviewed main contribution, local verification passed
all 139 Python tests. The unchanged rendering/photo suites passed 118 of 119 Node tests, with
one explicit historical whole-file audit skip described above and no failures.
Knowledge generation, original retrieval replay, source import, FAIR metadata,
transcripts, film streams and publication links passed their checks. The full
Chromium/WebGL smoke workflow passed; the new comparison-guide assertions also
passed independently and are included in the unified CI browser workflow.

The final capture contains 13 frames and 34 actual browser-loaded source/asset
hashes, all verified against source checkpoint `21d1539`. The six published
PNGs are verbatim copies, and all three pairs use identical camera and viewport
settings. The larger desktop shadow budget survives phone/tablet resizing and
returns to a byte-identical desktop frame. No physical mobile-device performance
measurement was made. Baseline capture time and original harness bytes remain
explicitly unrecorded in the comparison manifest.

The first remote browser run exposed a test-harness wait: it decoded every
comparison image while lower-page images were still deferred by lazy loading.
The reading-page check now requests every image before decoding it. The published
page keeps lazy loading, and the renderer/capture bytes are unchanged. A fresh
complete workflow is required after this correction.

Exact final-head CI, integration review and publication identities are recorded
with the pull request.

## Remaining scientific work

The next artifact improvement should resolve engineering datums and part
revisions before a prospectively defined photographic comparison. Reflector
cavity/optical boundaries remain the audit's open question. Ground photometry,
individual rock registration, actual grain statistics and present material
condition require separate evidence and calibration. Neither more detailed
meshes nor higher shadow resolution supplies that validation.
