# Apollo 11 engineering archives handoff

12 December 2026 · engineering evidence increment

[Rendered guide](../apollo11-engineering.html) ·
[Machine-readable register](../../data/engineering/apollo11/registry.json) ·
[Data conventions](../../data/engineering/apollo11/README.md)

## What this increment completes

The archive survey establishes an actionable source base for detailed Apollo 11
modeling: 21 document/archive entries, 24 candidate constraints, 11 questions and
classification safeguards, and 13 artifact families. Thirteen inspected PDF
scans have byte counts, SHA-256 digests and page counts. Selected relevant pages
were rendered and visually inspected; OCR alone was not used to accept drawing
labels or training/flight markings.

The register distinguishes manufacturing sheets, assembly/training illustrations,
nominal dimension tables, flight images, inventories and uninspected holdings.
All candidate constraints remain `candidate_not_applied`. They include an
explicitly unknown aperture pitch and a flown-lens filter; the count is not a
claim of 24 new measured dimensions.

No PDFs are redistributed in this increment. Verified external links and available
hashes identify the inspected versions. Contractor, archive and image-specific
rights are recorded rather than inferred from NASA hosting or public access.
The NARA finding-aid hash is unavailable; the Purdue handbook contents remain
uninspected. These limitations are explicit.

## Strongest source paths

| Work package | Immediate sources | Boundary to preserve |
|---|---|---|
| Eagle / LM-5 | LM-5 Structures Handout LSG 770-154-10; NASA-TN-D-6850; original Grumman drawing samples in Virtual AGC | Training plates and tentative drawing-family ranges do not establish the released LM-5 flight configuration. |
| LRRR | EASEP-MT-01, Table 3-1; McCullough in NASA SP-282, pp.171–175; NASA SP-214, Fig.7-6 | Assembly envelope, machining stock, finished panel and optical entrance plane are different quantities. |
| PSEP | EASEP-MT-01, Tables 2-1, 2-2 and 2-14; NASA-TN-D-6738 Apollo 11 appendix | Distinguish central station, sensor plus shroud, individual solar panels and complete deployed wings. |
| TV camera and tripod | Westinghouse monochrome manual, Fig.2-2; LM-5 handout, plate T30915-119.1; stowage Lists B/D | Match camera 607R962, flown wide/day lenses and tripod LDW340-55500-1. The tripod illustration is not dimensioned. |
| Flag | NASA-CR-188251, narrative and appendix | One appendix sheet shows January 1970 authorization; Apollo 11 drawing effectivity remains unresolved. |
| Tools and small discards | Allton JSC-23454, Table 2; stowage lists; 31 July crew debriefing §10.45; returned Eagle artifacts | Typical-tool substitutions and planned transfers are not complete postflight measurements or disposal records. |

The guide links original archive entry points, individual sheets and exact PDF
pages. Virtual AGC's collection largely derives from NARA aperture cards, while
the inspected LDW280-54000 B sheet 3/frame 1 is in its supplementary collection;
individual NARA provenance for that sample was not established. The NARA finding
aid's E.215 and E.216 descriptions must not be conflated.

## Concrete findings for the next model revision

1. **Reflector depth and recess:** the current shallow schematic panel should be
   reconsidered against the construction paper's deep webbed structure and
   recessed optics. The 18-inch-square, 4-inch-thick starting stock is not a
   direct finished-part bounding box. Nor does 3.5-inch web spacing establish
   the aperture-centre pitch. No correction was applied in this increment.
2. **Footpad disagreement:** the LM-5 handout labels 36 inches; the landing-gear
   report says 37 inches. Retain both. Find the applicable released drawing,
   revision and measurement definition; investigate rounding or different
   boundaries as hypotheses, not explanations already established.
3. **PSEP variants:** the manual specifies six panels, two groups of three,
   nominally 60° from horizontal. The [photogrammetric comparison, §4.1](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11Photogrammetry.html),
   distinguishes flown and qualification hardware; the earlier angle discrepancy
   is now classified by context. Training-unit photos and a non-flight antenna
   pin remain explicitly labeled. The heater's 3.2-inch height includes its base
   plate; the 3-inch diameter describes the cylindrical body only.
4. **Disposition:** the 16 mm DAC and documented accessories returned with
   Armstrong. The stowage list separates offloaded PLSS from OPS retained in the
   ascent cabin. Do not copy complete museum backpack stacks into a discard
   scene or place every camera on the surface. Still-camera bodies, magazines,
   close-up camera/cassette and tools need individual reconciliation.
5. **False matches:** the UNT item titled “Flag Assembly,” LSPE-2348520, concerns
   a later seismic experiment. The 1970 LRRR leveling-leg drawing is another
   archive lead with unresolved applicability. Neither supplies accepted Apollo
   11 geometry in this pass.

## Preserved baseline

Base main commit: `1927509a194a15faf1983ca3b87ac12248458907`.

The register records hashes for the production equipment code and manifest,
B008 case, image-source manifest, annotations and numerical result. These files
are unchanged. B008 remains a conditional same-image diagnostic with unknown
physical accuracy; engineering-source discovery does not improve its measured
residual or make it independent. Its original protocol, amendment and prior
handoff remain authoritative.

This increment adds the archive guide to the existing desktop/mobile browser
reading checks and links it from the Apollo 11, equipment, photographic and
assumptions pages. Source aliases participate in the existing FAIR inventory and
RO-Crate exports. The retained [structural audit](../../tools/check_engineering.mjs)
checks internal document/locator references, source aliases, page bounds, scan
declarations, unit conversions and candidate status. It runs in the publication
workflow and includes mutation tests for broken records. It does not certify
scientific correctness of the sources or fetch remote scans.

## Reproduce the publication checks

From the repository root:

```sh
node --test tools/check_engineering.mjs
python3 -B tools/build_metadata.py --check
python3 -B tools/check_metadata.py
python3 -B tools/check_fair.py
python3 -B tools/check_publication.py
```

The repository's [publish workflow](../../.github/workflows/publish.yml) also
runs the broader scientific regression suite and Chromium smoke checks.
`tools/smoke_browser.mjs` follows the equipment-to-engineering-to-photographic
reading path and checks both desktop and mobile layouts. CI produces screenshots
for review. These are publication and implementation checks, not independent
physical validation of a future mesh.

## Local verification record

At the initial branch revision on 12 December 2026, the 12 metadata tests passed; the FAIR check verified 462
source links, 120 input records, 53 assumption entries, 273 RO-Crate files and
39 asset records. Publication link and tour checks passed. All six baseline
files match their bytes at the base commit; internal evidence references and
PDF page bounds passed the structural audit. Separate factual reviews checked
the LM, scientific-instrument and equipment sections against the inspected
sources; provenance and caption qualifications raised in review were corrected.
The branch workflow records the subsequent full regression/browser result and
the main-branch workflow records publication.

## Completion review

The continuation review added the PSEP comparison as the 21st document, reusing
the existing source-catalogue alias. It clarified the panel-angle hardware
contexts and the heater dimension boundaries described above. The source
register audit is now retained in the repository and automatically selected by
the existing Node test workflow. Its six tests pass, including deliberately
broken-reference, page-bound, scan-metadata and conversion cases. All six
production and B008 baseline files were rechecked against both the declared
commit and this working tree; they remain byte-identical. Subsequent CI records
the final source counts and the complete publication checks.

## Browser evidence capture correction

The first branch run passed 55 Python and 99 Node tests plus all browser checks.
Visual review found that its 10,117-pixel mobile full-page PNG repeated its top
content starting exactly at row 8192; corresponding pixels matched exactly.
The static HTML contains one page header and one H1. This was a screenshot
capture failure, not evidence that the site duplicated its content.

The reading-page harness now captures documents taller than 8192 pixels in
ordinary viewport tiles and records each tile's actual scroll offset in a JSON
index. The final tile may overlap its predecessor because the browser clamps
scrolling at the page end; offsets make that explicit. Shorter page captures
retain their existing format. Review the final branch workflow artifacts when
checking the complete mobile guide; the superseded full-page PNG is unsuitable
as evidence below its capture limit.

## Recommended next bounded task

Start with the LRRR assembly. Map proposed parameters to the verified source
definitions: pallet, finished panel, web/cavity structure, reflector mounting,
hinge axis, support contacts and aiming mechanism. Keep unknown centre pitch and
edge margins explicit. Match the configuration to SP-214's identified flight
hardware and preserve a separate geometry version. Declare the comparison and
reserved check observations before changing dimensions against photographs.

The next manageable work package is the TV body and flown lenses, followed by
PSEP component reconciliation. Eagle's detailed structure and the remaining
discarded equipment require more part/revision and disposition work. Dedicated
sources for solar-wind support hardware, commemorative items and several small
parts remain gaps. No archive contact was made, and no claim of an exhaustive
artifact inventory or complete drawing coverage is intended.
