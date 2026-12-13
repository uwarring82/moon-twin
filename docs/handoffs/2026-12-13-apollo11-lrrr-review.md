# Independent Apollo 11 reflector audit review and integration

13 December 2026 · [PR #20](https://github.com/uwarring82/moon-twin/pull/20) ·
[Independent review](https://github.com/uwarring82/moon-twin/pull/20#pullrequestreview-6321096638) ·
[Integration/publication receipt](https://github.com/uwarring82/moon-twin/pull/20#issuecomment-7676679710)

## Decision and scope

**No blocking scientific or implementation defect was found.** PR #20 was
merged with its contribution history preserved. This separate ChatGPT review
session used independent scoped source, implementation and photographic-operator
reviews. These are agent reviews, not human metrology or human retrieval
adjudication. No scientific correction or additional test was warranted.

The [original audit handoff](2026-12-13-apollo11-lrrr-audit.md),
[readable audit](../apollo11-lrrr-parameter-audit.md) and
[parameter mapping](../../data/engineering/apollo11/lrrr-parameter-audit.json)
are retained unchanged. This record adds review and integration evidence only.
It does not change geometry, perform photographic fitting, evaluate a new
photograph or optimize retrieval.

## Exact identities

| Checkpoint | Reference |
| --- | --- |
| Main before review/merge | `be648fe9fa72bb01c9065d66f7423862c3d6f997` |
| Independently reviewed PR head | `d7ae67c4271a3341c11baecfeb75438a82825d09` |
| Reviewed and merged contribution tree | `05765c48c6a80299f3e097af925aac2e9e8e5f0a` |
| Reviewed-head full CI | [49134983503](https://github.com/uwarring82/moon-twin/actions/runs/49134983503), passed |
| CI test merge | `fdb09afe63d65bb438ad6c879592868294c3707b` |
| History-preserving merge | `60344ab09a68e0bef83244cba04522d750923fd6` |
| Merged-main CI and Pages | [49139196448](https://github.com/uwarring82/moon-twin/actions/runs/49139196448), passed |
| Immutable retrieval-v1 freeze | `ae96b190250e991e8b754f12482ceffafae3254e` |
| Separate, unchanged PR #19 head | `81f49449ac2478a1c03800685a16bb8ab7da838d` |

Both the CI test merge and actual merge have the starting main and reviewed PR
head as their two parents, and exactly the reviewed tree. The contribution's
two original commits remain ancestors; no squash or rebase was used. The CI
checkout identity was checked in the job log and against the Git tree object.

This handoff is a subsequent documentation checkpoint. Its own exact commit,
fresh CI and final publication verification are recorded in the linked receipt
after observed completion; a file cannot contain its own final commit hash.

## Source review

Existing primary PDF bytes were independently rehashed and freshly rendered for
visual inspection. No new download is claimed for this review. Their complete
SHA-256 digests, byte counts and page counts match the audit and existing
engineering registry:

| Exact scan | SHA-256 | Bytes / PDF pages |
| --- | --- | --- |
| [EASEP-MT-01, 25 April 1969](https://www.lpi.usra.edu/lunar/ALSEP/pdf/31111000651461.pdf#page=111) | `5976772a56fec480afa1442d9caa49d2c024c9bc326fbb80f48dbada481a6dc9` | 7,633,326 / 173 |
| [NASA SP-282, 1971](https://ntrs.nasa.gov/api/citations/19720005742/downloads/19720005742.pdf#page=167) | `d9c1b6c0a59deeeb1f3e8f0ff491aa342f62f702e5c96e9d996632cb7317b32b` | 56,102,831 / 191 |
| [NASA SP-214, 1969](https://ntrs.nasa.gov/api/citations/19700000726/downloads/19700000726.pdf#page=173) | `99b1984f2e0e66682d2a33331f39915447e89032055683d283620c52b2f9fdcb` | 32,131,355 / 213 |

All 13 cited document locators, source aliases and applicability declarations
match the existing registry. Sixteen non-null scalar unit conversions reproduce
exactly with decimal arithmetic; unknown values remain null. The existing ILRS
and JPL nominal descriptions were also rechecked.

The visual reads covered the manual's title/effective pages, Table 3-1
(printed 3-2 / PDF 111), assembly/mount Figs. 3-1–3-4 (PDF 112–115), deployment
sections (PDF 116) and ground-demonstration Fig. 4-9 (PDF 136); McCullough's
printed pp.171–175 / PDF 167–171; and SP-214's title and printed pp.165–167 /
PDF 173–175. PDF page numbers here are one-based in these exact scans.

The distinctions in the audit are supported:

- EASEP Table 3-1 specifies separate pallet and gross array-assembly envelopes.
  The assembly includes the aiming handle; neither envelope defines the bare
  finished panel.
- McCullough separates machining stock, deep structural webs and the reflector
  mount. Eighteen-inch stock is not a finished bounding box; 3.5-inch web
  spacing and groups of four do not determine aperture-centre pitch or margins.
- SP-214 Fig. 7-1 and its text support recessed optics and separate mounting
  components. Printed p.166 explicitly identifies Fig. 7-6 as flight hardware.
  The nominal half-diameter relation concerns the front optical recess. It
  establishes neither full bore depth, an exact visible-rim datum nor a
  manufacturing tolerance.
- Rounded institutional dimensions and exact unit conversions do not create
  uncertainty bounds. Finished edges, pitch, margins, mouth dimensions and
  optical-plane datums remain unresolved. Complementary records may share
  design/hardware ancestry and are not independent dimensional replicates.

## Constructor and B008 correspondence

The audit matches the actual `reflector()` constructor and LRRR manifest:
460 × 460 mm in-plane outline, 30 mm out-of-plane slab, 460/11 mm pitch,
distinct centre/optical-edge/holder-edge margins, nominal 38 mm discs, closed
graphical holders and four perimeter-trim boxes. The optical-disc origins are
4.3 mm above the box top. The model contains no physical cavity geometry.
The code variable `rim` describes panel trim, not an individual aperture rim.

The actual extractor reads all 100 optical-disc instance origins and normalizes
X/Z by the panel box bounds. Local Y is retained as metadata but does not enter
the homography. Three box corners and the internal `r4-c2` origin determine
the projective alignment. Planar scale/aspect/perspective and some discrepancy
at the internal control can be absorbed by that alignment.

The frozen photographic picks estimate visible upper rim/ellipse centres,
which need not coincide with projected optical centres. An ellipse centre is
not generally the perspective projection of its parent circle's centre.
Mixed physical surfaces, occlusion and illumination add ambiguity. B008
therefore establishes neither absolute dimensions, calibrated attitude,
cavity depth nor a unique physical cause of its residuals. Its original
indeterminate physical-accuracy status is preserved. Another image is not
automatically independent of upstream model evidence.

The sole later hypothesis has adequate prerequisites: flight-applicable
released sections and dimensional datums; human source-only identification
of surfaces with repeatability and unresolved occlusions; prospectively
declared camera/scan evidence and ancestry; and a separate 3D observable
operator with reserved checks. It remains untested. B008's height-insensitive
operator cannot itself test a recess change.

## Checks and preservation

All four new audit tests usefully check existing source/locator declarations,
scan identity/page bounds, units, explicit unknowns and correspondence to the
actual constructor/extractor for all 100 origins. The local focused suite
passed **36 tests, zero skips**. Deterministic metadata, FAIR integrity and
frozen retrieval reproduction also passed.

The live correspondence test intentionally skips if pinned constructor,
manifest, extractor or B008 hashes later differ. This is acceptable for a
historical audit, but **a skipped test is not verification of changed geometry**,
even when overall CI is green. Future geometry requires its own revision and
correspondence evidence. At the reviewed head this test ran and passed, with
no skips. Source consistency checks do not download scans or certify source
interpretation; the independent source review supplies separate evidence.

Direct Git comparison found **330 of 334 pre-existing main files unchanged**.
The only modified existing files in PR #20 are root HANDOFF and three generated
metadata files; the four additions are the audit JSON, readable audit, original
audit handoff and checker. Production geometry, manifest, engineering registry,
validation plan, assumptions, B008 protocol/annotations/fixtures/results and
all retrieval materials are unchanged.

All **9 declared frozen inputs/evaluator files**, the freeze manifest itself,
and **31 lexical/index/development files** match the immutable freeze exactly.
All 18 development cases are preserved. No corpus regeneration or tuning was
performed, and no agent judgment is represented as human evidence.

## Publication verification

The reviewed-head full CI passed **117 Python tests and 110 Node tests, zero
Node skips**, frozen-result reproduction, all source/FAIR/transcript/media/
publication checks and the complete Chromium/WebGL workflow. PR deployment
was correctly skipped. This review uses the exact final-head run, not the
earlier source-head result.

Merged-main run **49139196448** passed the same complete suite for
`60344ab09a68e0bef83244cba04522d750923fd6`: verify job **151159929955** and
deploy job **151160875542** both succeeded. The deployment log identifies
that exact Pages build version. HTTP GET checks at **2026-12-13T17:18:02Z**
returned **200** and matched the following merged-revision files byte for byte:

| Published path | SHA-256 at the merge checkpoint |
| --- | --- |
| `docs/apollo11-lrrr-parameter-audit.md` | `411a9537eef2965a913e01962e4729440fd7b1d1d5b8ca5448f528484b9ed021` |
| `data/engineering/apollo11/lrrr-parameter-audit.json` | `07411b1a1e77f037642c0e01d9167a2003efb8c95ee5290c57f88cb70ed16aba` |
| `docs/handoffs/2026-12-13-apollo11-lrrr-audit.md` | `0dcc3e1d2fb12d33ddf8014ddc382b71fc519a08c22f3ab2f685e70cd76fd5fb` |
| `tools/check_lrrr_audit.mjs` | `5e38f0462019fc6788c308652883cdd2c68eb1ef30267b959a3cf2da32737cc1` |
| `HANDOFF.md` | `925c553ddb0e241fd2fc45c83391d0350902277ced3734b159890d0293c296da` |

URLs use the [public site](https://uwarring82.github.io/moon-twin/) plus these
paths. A revision query bypassed stale caches; it does not pin historical
Pages content. Observed byte equality establishes this publication checkpoint.
The subsequent handoff documentation changes root HANDOFF and generated FAIR
metadata. Its fresh CI and publication are recorded in the linked receipt;
the audit JSON, readable audit, original handoff and checker retain their bytes.

The publication is the existing static site containing the audit files and
handoffs. This contribution adds no new visitor-facing UI and makes no new
physical-validation claim. Browser evidence comes from the full CI workflow;
no new physical-device browser inspection is claimed.

## Stopping point

Stop after integration/publication verification. PR #19's branch was read only
for its preservation handoff and remains separate and unchanged. It has not
been reviewed or merged in this work package. Issues #1 and #11 retain their
unresolved scientific objectives. Geometry revision, photographic fitting,
broader reconstruction and retrieval optimization require separate work.
