# Apollo 11 reflector construction revision v2

13 December 2026 · model `apollo11-lrrr-construction-v2` ·
[Visual comparisons](visual-fidelity.html) ·
[Machine-readable revision](../data/models/apollo11-equipment/lrrr-construction-v2.json)

The production explorer now separates **100 open retainer mouths, recessed
optical entrance surfaces and internal mounting structure**. It replaces the
previous closed raised holders and solid slab. The original nominal outline,
10 × 10 optical-center layout, adopted pitch, mapped location and panel-frame
transform are retained. The change follows the engineering descriptions of
construction; it does not establish photographic accuracy or explain B008's
residuals.

**This remains a partial construction revision.** The source describes webs
about 101.6 mm deep and 88.9 mm apart. This model uses a deliberately illustrative
60 mm internal depth and ribs spaced at twice the retained adopted optical
pitch, about 83.64 mm. Those known nominal source constraints remain unapplied.
The smaller working depth retains the existing front datum and placement while
avoiding a new terrain-intersection problem. Finished depth, its tolerance and
complete pallet/aiming geometry remain unresolved. The 60 mm choice is not
presented as a source-supported dimension.

The [earlier audit](apollo11-lrrr-parameter-audit.md) and its
[machine-readable mapping](../data/engineering/apollo11/lrrr-parameter-audit.json)
remain unchanged historical records of the original constructor.

## What the sources support

The three retained original scans were rehashed and freshly rendered for this
revision. SHA-256, byte count and page count match the existing engineering
register. Page numbers below are one-based in those exact scans; no schematic
or photograph was scaled to obtain a dimension.

| Source and exact locator | Supported construction | Boundary retained |
| --- | --- | --- |
| [EASEP-MT-01, 25 April 1969](https://www.lpi.usra.edu/lunar/ALSEP/pdf/31111000651461.pdf#page=113), §§3-6–3-9, Figs.3-3/3-4, printed 3-4–3-6 / PDF 113–115 | Separate cavities, retainers and upper/lower mounting rings; side and rear multilayer insulation with an outer Dacron cover | Preflight Apollo 11 description. Exact mouth, ring and finished-panel datums are not supplied. Pallet/gross-array envelopes are not finished panel dimensions. |
| [McCullough, NASA SP-282](https://ntrs.nasa.gov/api/citations/19720005742/downloads/19720005742.pdf#page=168), §III/Fig.1, printed 172 / PDF 168 | Orthogonal structural webs, four mounts per cell, mid-height diaphragm and plugged front lightening holes | The reported web depth/spacing are retained separately from the later machining-stock paragraph. The source does not establish the model's optical pitch. |
| SP-282, §IV/Fig.2 and §V, printed 173–174 / PDF 169–170 | Separate aluminium retainer, upper/lower Teflon mount rings and four panel-to-pallet interfaces | Mount-ring thermal clearance is not the optical recess or a visible-rim datum. Exact ring dimensions remain unknown. |
| [NASA SP-214](https://ntrs.nasa.gov/api/citations/19700000726/downloads/19700000726.pdf#page=173), ch.7, Fig.7-1 printed 165 / PDF 173; flight-hardware identification printed 166 / PDF 174 and Fig.7-6 printed 167 / PDF 175 | Recessed entrance/mount topology, nominal 38 mm optical diameter and flight-applicable perforated-front/covered-side appearance | The photograph is not a dimensioned manufacturing drawing. Nominal half-diameter recess does not establish exact visible-rim or optical datums, full bore depth or tolerance. |

A visibly exposed open lattice would misrepresent this evidence. Accordingly,
the front remains a continuous metal surface between its 100 real openings;
internal webs are hidden by the side/rear thermal cover. The small plugged
lightening-hole outlines are omitted. No false openings are introduced there.
The complementary manual, designer account and mission report may share design
or hardware ancestry; they are not independent dimensional replicates.

## Coordinate and material choices

Panel-local X/Z span the array and +Y is the outward normal. The historical
`panel_thickness_m = 0.030` parameter is retained only for registration: the
front surface stays at Y = +15 mm, and the original panel-group transform
is unchanged. There is no longer a 30 mm solid box at that datum.

| Quantity | Renderer value or relation | Evidence status |
| --- | --- | --- |
| In-plane outline; array; optical-face diameter | 460 × 460 mm; 10 × 10; 38 mm | Retained nominal descriptions; physical tolerances unknown |
| Optical-center pitch | 460/11 mm on both axes | Retained adopted layout; physical pitch unknown |
| Internal working depth / web thickness | 60 / 1 mm | Illustrative; source about 101.6 mm depth explicitly remains unapplied |
| Web-center spacing | Twice adopted optical pitch | Illustrative four-mount cells; source 88.9 mm spacing explicitly remains unapplied |
| Midplane diaphragm thickness | 1.27 mm | Source nominal 0.05 in; exact unit conversion does not create a manufacturing tolerance |
| Open mouth / outer retainer diameter | 39 / 40.4 mm | Illustrative, separately recorded from the nominal optical diameter |
| Mouth-to-optical separation | 19 mm | Illustrative visible-datum choice motivated by the nominal half-diameter relation; physical exact separation remains unknown |
| Upper/lower mounting-ring planes | At optical entrance and 4 mm below | Illustrative supports; source identifies their topology, not these datums |
| Rendered mouth-to-floor distance | 29.365 mm, ending at diaphragm top | Derived illustrative bore extent; distinct from the 19 mm front recess and unknown physical full bore depth |
| Side cover thickness / rear mounting-pad size | 0.8 mm / 12 × 6 × 12 mm | Illustrative dimensions |
| Curved-part tessellation | 24 angular segments | Rendering choice; perforated face, mouths and wells share angular vertex sets |

All unsupported physical values and their uncertainties remain `null` in the
revision record. Necessary renderer values occupy separate fields. Source
nominal quantities are retained even when this bounded model does not adopt
them. Neither the 18-inch stock outline nor gross array/pallet envelopes replace
the existing nominal panel outline.

The optical face is an opaque circular proxy. Its full fused-silica body,
mounting tabs and internal reflection are not rendered. Thin annuli distinguish
the two source-described mounting rings. Grey metallic retainers, darker cavity
interiors, pale rings and white thermal cover use explicitly uncalibrated
colors, roughness and metalness. These are appearance settings, not measured
BRDFs, optical efficiency, dust loading, thermal distortion or present condition. The thin front, retainer, mount, optical and rear-cover surfaces cast shadows from both sides of their actual triangles, preventing a one-sided shadow-pass light leak. This introduces no cap or opaque fill across an entrance.

Four rear pads now join the panel to the retained illustrative stand at chosen
web intersections. The original four horizontal foot anchors are preserved;
their lower vertices follow local display terrain, and support rods terminate
at the foot tops. The isolated decorative carry-bar is removed. It was not a
connected reconstruction of the documented aiming-handle mechanism. Full
pallet, hinge, aiming and alignment hardware remain separate work.

## Verification boundaries

[The v2 construction checks](../tools/check_lrrr_construction.mjs) trace rays
through every actual opening to its optical face, probe its retainer and inward
wall, and check the front sheet between mounts. They compare all 100 X/Z centers,
nominal outline and complete panel-group transform with the authenticated
previous constructor. Finite vertices/instance matrices, flat and uneven terrain,
the actual mapped terrain and four foot contacts are checked. Deliberate capped,
shifted, raised and floating mutations must fail. Parameter validation rejects
nested-diameter collisions and mounting planes below the diaphragm.

The geometry contains 24,888 rendered triangles in 25 mesh objects, with the
repeated parts instanced. The per-model budget changes only for the explicit v2
reflector, to 30,000 triangles; other equipment keeps its previous 15,000 bound.
The [visual comparison record](visual-fidelity.html) supplies matched captures,
movement observations and rendering-cost comparison. Geometry counts and CPU
submission timings do not establish GPU frame rate or real-device performance.

The original B008 source, images, annotations, operator, protocol and results
remain unchanged. [Archived reproduction](../tools/reproduce_frozen_photographic.mjs)
continues to use its original constructor. The prior live-to-v1 correspondence
is retained as a [historical record](../data/models/apollo11-equipment/lrrr-v1-correspondence.json);
strict equality of the intentionally changed live reflector is superseded by
the explicit v2 construction contract. Archived reproduction retains B008's
**indeterminate physical-accuracy verdict** and does not validate these revised
mouths, materials or recessed optical planes. No photographic comparison or
height-sensitive observable is added here.

Next scientific work requires a flight-effective dimensioned panel/mount record,
resolved optical/mouth datums, a consistent full pallet and ground registration,
and a prospectively specified observable with independent photographic evidence.
The frozen retrieval baseline, human-review packet and sealed-sample preparation
remain separate and unchanged.
