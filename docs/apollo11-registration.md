# Apollo 11: registering the mapped surface plan

The site plan imports the published LROC Apollo 11 spatiotemporal mapping
dataset. It adds eight equipment positions, 453 traverse segments and 86
photograph stations to the existing terrain-based reconstruction. These are
mapped reconstructions from imagery and mission records. They are not a new
surface survey, and routes do not locate individual footprints.

## Source and preserved evidence

The [LROC data product](https://data.lroc.im-ldi.com/lroc/view_rdr/SHAPEFILE_APOLLO_11)
was updated on 21 August 2025. Its original 116,096-byte PDS archive is retained
without modification as [APOLLO_11.ZIP](../data/sites/apollo11/raw/APOLLO_11.ZIP).
The archive contains the full published dataset, including layers and mission
dialogue that the present scene does not display. The
[manifest](../data/sites/apollo11/manifest.json) records the source URL,
retrieval time, byte count and SHA-256 digest of the archive and each member.
Selected READMEs and the projection file are also available directly.

The authors request citation of Gonzales, N.R., Henriksen, M.R., Wagner, R.V.
and Robinson, M.S. (2019), *Apollo 11: Where They Were When — A New
Spatiotemporal EVA Map*, 50th Lunar and Planetary Science Conference,
[abstract 3089](https://www.hou.usra.edu/meetings/lpsc2019/pdf/3089.pdf).
LROC's [terms](https://lroc.im-ldi.com/about/terms) state that data products
delivered through its PDS interfaces are public domain. The native source
archive and requested scientific citation remain attached to this derivative.

## Horizontal coordinates

The native PRJ defines an equidistant cylindrical projection on a spherical
Moon with radius **1,737,400 m**, central meridian **180° E**, standard parallel
**1° N**, and zero false easting and northing. The standard parallel controls
the easting scale; it is not a latitude offset. With angles in radians,

\[
x=R\cos(1^\circ)(\lambda-180^\circ),\qquad y=R\phi.
\]

The source README identifies the mapping basemap as
`NAC_DTM_APOLLO11_M150361817_50CM.TIF`. The existing explorer image uses
`NAC_DTM_APOLLO11_M150368601_50CM`. Both belong to the Apollo 11 stereo product,
but this implementation does not assume that their independent image ties
have zero residual.

The equipment layer's `LM descent stage` and the station layer's `LM` share
exactly the same native point:

| Quantity | Value |
| --- | ---: |
| Native projected x | −4,745,695.432382148 m |
| Native projected y | 20,442.833896296128 m |
| Inverse-projected latitude | 0.674161450181° N |
| Inverse-projected longitude | 23.473156214813° E |
| Existing scene station | 0.67416° N, 23.47314° E |
| Source LM minus projected scene station | +0.491613 m east, +0.043974 m north |

These extra digits identify the transformation and permit reproduction; they
do not establish measurement accuracy. The scene station comes from NASA's
[Apollo landing-site coordinate table](https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_sites.html),
which identifies planetocentric DE421 Mean Earth/Polar Axis coordinates.
The source PRJ's generic `D_Moon` datum does not by itself provide a complete
dynamic reference-frame realization.

For every imported feature, the normalizer subtracts the source LM x/y. Thus
the source LM becomes the scene's `(east,north)=(0,0)`. Relative scale and
orientation are retained. The renderer uses x east, y up and z south, so
the horizontal scene coordinates are `(x,z)=(east,-north)`.

This is a **single-anchor display translation**. The roughly 0.5 m discrepancy
between the two LM coordinate descriptions is recorded, not silently turned
into a formal error estimate. No rotation, local distortion correction or
joint image/terrain fit is inferred from one point. Projection offsets are
not claimed to be a fitted three-dimensional tangent frame. The difference
between the projection's longitude scale at 1° N and a tangent-plane scale at
the LM latitude is about 0.0083%; that is below 1 cm over 100 m but is still a
defined approximation, not an additional observation.

## Imported contents

The normalized [site.json](../data/sites/apollo11/site.json) is lunar projected
JSON, **not WGS84 GeoJSON**. Every feature retains native projected coordinates,
its source layer, original attribute values and record number. Local offsets
are stored to 0.001 m only to bound file size; this is storage quantization,
not evidence of millimetre positional accuracy.

| Layer | Imported content |
| --- | --- |
| Equipment | Flag, SWC, TV camera, LRRR, LRRR cover, PSEP, LM descent stage and MESA: eight mapped point locations. |
| Armstrong / CDR routes | 235 source segments, containing 644 vertices. |
| Aldrin / LMP routes | 218 source segments, containing 456 vertices. |
| Photo stations | 68 Hasselblad stations and 18 ALSCC stations; one station may correspond to several photo IDs. |

Traverse segments are preserved separately, including their original part
boundaries. Each segment's starting GET string is joined by its ID to the
corresponding astronaut-point table, following the source README. Original
table record order is not assumed to be chronological. The plan does not
interpolate a continuous astronaut trajectory or infer per-object deployment
times from these fields.

## What remains unvalidated

The source tables do not supply a covariance for each position. The derivative
therefore retains `position_covariance_m2: null` with a reason; null does not
mean zero error. There is also no imported elevation for equipment or photo
stations. A marker can be draped over the existing terrain for display, but
that height is sampled terrain, not a measured equipment altitude.

The 2019 conference abstract reports timing estimates of approximately ±1 s
for activities within the TV camera view and an average ±14 s outside it,
while also discussing an earlier basemap's registration offsets and a planned
coordinate adjustment. It describes the mapping method, rather than supplying
a final per-feature covariance for the 2025 archive; those aggregate values
are therefore not assigned to every record. GET also retains the source's
transmission-time convention, including its stated lack of a 1.25 s
Earth-transmission-delay correction. No new timing conversion is applied.

A whole-EVA reference plan combines locations across the EVA. It does not
claim that every object was present simultaneously, that a foil collector
remained deployed after recovery, or that equipment and the flag are intact
today. Object meshes, survival state, precise deployment/recovery timing,
photometric calibration and local horizontal registration need separate
evidence. The next registration step should compare multiple identifiable
features in both orthophotos and the terrain crop, fit only justified degrees
of freedom, and reserve independent features to assess residuals.

## Reproduce and check

The importer needs Python's standard library and the retained source archive;
it performs no network access or optional-package installation.

```bash
python tools/import_apollo11_site.py
python tools/import_apollo11_site.py --check
python tools/check_apollo11_site.py
```

The checks verify every archive member's digest, byte-identical reproduction,
source inventory, LM registration, north/south signs, preservation of every
route vertex, and rejection of changed archives, deleted DBF rows and invalid
geometry. A source refresh should update the manifest only after reviewing
the changed source, projection, layer inventory and registration.
