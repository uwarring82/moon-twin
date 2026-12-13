# Apollo 11 laser reflector: parameter and source audit

13 December 2026 · [issue #1](https://github.com/uwarring82/moon-twin/issues/1)

The current renderer represents the reflector with a **solid 30 mm panel,
raised closed holders and flat optical discs**. The inspected engineering
records describe a **webbed panel and recessed optics in separate mounts**.
This establishes a difference in represented construction. It does not identify
which dimensional change would explain B008's photographic residuals.

The [machine-readable audit](../data/engineering/apollo11/lrrr-parameter-audit.json)
connects ten quantities to the actual constructor, geometry extractor and existing
source IDs. It is an additive record of main
`be648fe9fa72bb01c9065d66f7423862c3d6f997`. Production geometry, B008 and retrieval
materials are unchanged. No correction, new photographic fit or new photograph
selection is included.

## What is actually rendered

In the unrotated panel frame, **X and Z span the panel; +Y is the outward
normal**. Thus `panel_depth_m` is the in-plane Z length, whereas
`panel_thickness_m` is the out-of-plane thickness. Let W = L = 460 mm,
t = 30 mm and D = 38 mm, with ten rows and ten columns. These are nominal
implementation values, not newly measured dimensions.

| Quantity and measurement boundary | Current value or expression | Evidence status and unresolved physical counterpart |
| --- | --- | --- |
| Solid panel box outline, excluding supports and pallet | W × L = 460 × 460 mm | Nominal institutional description; exact finished-panel edges and tolerances unknown. |
| Solid panel box thickness | t = 30 mm; top Y = 15 mm | Illustrative. The sources distinguish structural webs, stock and gross assembly height. |
| Array and centre pitch | 10 × 10; p = W/11 = 460/11 mm, about 41.82 mm | Count nominal; pitch is derived from display parameters. Physical centre pitch remains unknown. |
| Edge-to-centre margin | p = 460/11 mm | Distance from box edge to the outermost centre; not optical-edge clearance. |
| Optical-edge / holder-edge margins | p − D/2 / p − 1.07D/2; about 22.82 / 21.49 mm | Derived circular-envelope margins; neither is an engineering measurement. |
| Optical entrance-face diameter | D = 38 mm | Supported nominal face diameter; tolerance and incidence-dependent clear aperture unknown. |
| Holder and apparent aperture surround | Outer diameter 1.07D = 40.66 mm; height 0.14t = 4.2 mm; radial surround 0.07D/2 = 1.33 mm | Illustrative closed cylinders, without a hollow cavity or separately modeled physical retainer. |
| Optical-disc plane | Y = t/2 + 0.14t + 0.1 mm = 19.3 mm | 4.3 mm above the box top and 0.1 mm above the holder cap. Physical entrance-plane coordinates remain unknown. |
| Panel perimeter trim | Width 0.45t = 13.5 mm; Y range 10.65–24.15 mm | Illustrative. The code variable `rim` names this panel trim, not an individual aperture rim. |
| Physical recess/cavity | No implemented cavity mesh or depth parameter | Source nominal half-diameter relation retained; no absolute depth, coordinate datum or tolerance assigned. |

These expressions come from
[`reflector()`](../explorer/equipment.mjs) and the
[LRRR manifest](../data/models/apollo11-equipment/manifest.json), not from a
separate geometric model. The three coloured sectors are motifs 0.2 mm above
the discs, without optical ray tracing. The 18-segment disc and 16-segment
holder are rendering approximations; polygon extrema are not new physical
diameter measurements. Float32 vertex/matrix differences are numerical
representation, not measurement precision.

## Reinspected source definitions

All three downloaded scans match the existing
[engineering register](../data/engineering/apollo11/registry.json) in SHA-256,
byte count and page count. The mapping retains their complete digests, editions,
Apollo 11 applicability and page/figure/table locators. The page numbers below
are **one-based in those exact scans**. Relevant tables and drawing labels were
visually inspected; no dimensions were inferred by scaling the pictures.

| Existing source and exact location | What the source establishes | Boundary that must remain separate |
| --- | --- | --- |
| [EASEP-MT-01, 25 April 1969](https://www.lpi.usra.edu/lunar/ALSEP/pdf/31111000651461.pdf#page=111), Table 3-1, printed 3-2 / PDF 111 | Pallet 26.00 × 27.25 × 3.25 in; array gross form factor 19.00 × 19.50 × 8.25 in; count 100 | Separate assemblies. Section 3-6 includes the aiming handle in the array assembly. Neither envelope is a finished bare-panel box. |
| EASEP-MT-01, Figs. 3-2–3-4, printed 3-4–3-6 / PDF 113–115; §§3-12–3-14, PDF 116 | Pallet, array, hinges, aiming handle, mount and deployment mechanisms | Topology diagrams do not supply pitch, margins, cavity diameter or optical-plane datums. |
| [McCullough, NASA SP-282, 1971](https://ntrs.nasa.gov/api/citations/19720005742/downloads/19720005742.pdf#page=168), printed 172 / PDF 168, §III and Fig. 1 | Panel machined from 18-in-square, 4-in-thick stock; structural webs about 4 in deep and spaced 3.5 in apart; nominal cavity-height relation of half the optical-face diameter | Stock is not a finished bounding box. Web spacing and groups of four do not establish aperture-centre pitch. |
| McCullough, printed 173–174 / PDF 169–170, §§IV–V and Fig. 2 | Aluminium retainer, upper/lower Teflon rings, optical element and four pallet interfaces | Retainer clearance is a thermal mount detail, not cavity depth or entrance-plane uncertainty. |
| [NASA SP-214, 1969](https://ntrs.nasa.gov/api/citations/19700000726/downloads/19700000726.pdf#page=173), ch. 7, printed 165–167 / PDF 173–175, Figs. 7-1 and 7-6 | Recess/mount construction; 3.8 cm nominal optical diameter; printed p.166 explicitly identifies Fig. 7-6 as flight hardware | Flight applicability supports topology, without making the photograph a dimensioned manufacturing drawing. |

The full mounting cavity contains the optic and supports. The half-diameter
description concerns the front optical recess, not the full bore depth, and
does not establish an exact visible-rim datum.

For example, the manual's gross array envelope converts exactly to
0.4826 × 0.4953 × 0.20955 m using **1 in = 0.0254 m**. The pallet envelope
converts to 0.6604 × 0.69215 × 0.08255 m. Neither replaces W, L or t.
Likewise, 18 in converts to 0.4572 m, but the difference from the renderer's
rounded 0.46 m does not establish a 2.8 mm model error or a dimensional bound.
The nominal 3.8 cm optical diameter converts to 0.038 m using
**1 cm = 0.01 m**. All unspecified uncertainties remain `null`.

The current manifest's existing [ILRS description](https://ilrs.cddis.eosdis.nasa.gov/missions/satellite_missions/current_missions/ap11_reflector.html)
and [JPL description, 20 July 2004](https://www.jpl.nasa.gov/news/apollo-11-experiment-still-going-strong-after-35-years/)
were also reread for nominal dimensions and the 10 × 10 layout. JPL's paired
46 cm / 18 in and 3.8 cm / 1.5 in descriptions are rounded equivalents, not
exact unit equalities. These summaries do not resolve finished-part datums.

The manual's Fig. 3-1 (printed 3-3 / PDF 112) labels an external **holding
fixture**. Its Fig. 4-9 (printed 4-19 / PDF 136) is a ground demonstration.
Neither supplies lunar ground contacts. Similar assembly photographs and the
manual, designer paper and mission report may share evidence ancestry; they
are not independent dimensional replicates.

## What B008 can see

The [existing extractor](../benchmarks/photographic-layout.mjs) instantiates the
production constructor, reads the actual `lrrr-corner-cubes` instance origins,
transforms them back into the panel frame, and normalizes their X/Z coordinates
by the actual `lrrr-panel` box bounds. It records local Y and the offset above
the box top, then **drops Y from the projective comparison**.

The [unchanged case](../benchmarks/cases/B008.json) uses three box corners and
the extracted `r4-c2` origin as controls. The frozen photographic observable
is an estimated **visible upper aperture/rim ellipse centre**, which need not
be the projection of the optical centre. Even under an ideal perspective
projection, an ellipse centre need not coincide with the projection of its
parent circle's centre. Cavity depth, occlusion and illumination add ambiguity.
The panel-corner picks also need not correspond to the box-top plane beneath
the decorative trim.

A free homography absorbs planar scale, aspect and perspective. In this
constructor, changing W/L with the same grid fractions leaves normalized
centres essentially unchanged apart from Float32 effects. The internal control
can absorb some layout discrepancy. Diameter, rim shape and entrance height
do not enter the current model UV coordinates. Consequently, B008 cannot
determine an absolute panel size, cavity depth, calibrated attitude or unique
cause of the residuals. Its original **indeterminate physical accuracy**
status and retained results remain intact.

The equipment and photographic entries in the
[validation plan](../data/validation/plan.json) already distinguish software/source
consistency from physical accuracy. This audit makes the missing measurement
boundaries explicit. AS11-40-5950 remains excluded from the fit; it was not
newly selected or evaluated. A second photograph is not automatically independent
of upstream imagery used to construct the model.

## One later hypothesis, without a revision here

**Hypothesis:** a flight-applicable recessed optical face, with a separately
defined visible cavity/retainer mouth, requires different observable points
from today's raised disc origins when predicting the annotated upper-rim
appearance. This is a proposed correspondence/model revision, not a claim that
recess depth explains the existing residuals.

Testing it requires a released Apollo 11 panel/mount section with revision
effectivity and dimensional datums; source-only human identification of which
surface each annotation represents, with repeatability and unresolved occlusions;
and prospectively declared viewing evidence with camera/scan information and
shared ancestry assessed. Register a 3D observable operator and reserved checks
before changing geometry or fitting. Current B008 cannot test a height change
because its operator discards height. Preserve that baseline and report a later
revision separately.

## Verification

```sh
node --test tools/check_lrrr_audit.mjs
node --test tools/check_engineering.mjs tools/check_equipment.mjs tools/check_photographic.mjs
python3 -B tools/build_metadata.py --check
python3 -B tools/check_fair.py
```

The new check validates source references, scan identities, units, explicit
unknowns and correspondence to the actual constructor/extractor. Its numerical
tolerance covers Float32 representation only; it is not a physical acceptance
criterion. Source interpretation remains reviewable scientific judgment, not
human metrology or automatically certified truth. Retrieval inputs are not
regenerated for this audit. Issues #1 and #11 retain their unresolved objectives.
