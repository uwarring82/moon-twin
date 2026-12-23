# Tranquility Base terrain and visitor marks

Survey sampling, height references and image dates, with synthetic rocks and visitor disturbances distinguished from measured terrain.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:e0b1878287fa74885f43b47a91039283e4683dbfcf799e5ce1e73cc6103d424d
Default source revision: 02f212b3bf788b5d4d3770867a567c5d5101ce89

## Orbital imagery is a later reference survey

Claim ID: a11-orbital-imagery-time

Human review status was not recorded.

The orbital texture is an optional later reference survey, disabled by default in Historical replay. Enabling it does not make the image an observation of the selected UTC, and the navigation map remains a modern reference.

Evidence: observation; assessment: source-linked.
Applicability: model-capability; This describes product selection across scene epochs. Per-pixel acquisition times are incomplete, so no artificial validity interval is assigned.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Acquisition epochs for every contributing regional pixel and historical surface changes are unresolved.

### Limitations

- The selected simulation date does not change the acquisition time of a retained image.
- Later images can contain hardware or disturbance absent before landing.

### Evidence records

- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/missions/artifacts.json); json-pointer: /observation_layers/0/temporal_role.
  SHA-256: f41f3ecc958c252b5942d7df9afd3a611601fc762a80555777a9231d70090134
  Excerpt: Optional later orbital reference survey, disabled by default in Historical replay. Enabling it does not make it an observation of the selected UTC. The survey map remains a labeled modern reference.
  Source nac-a11: [NAC_DTM_APOLLO11](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11)
  Source nac-a11-mosaic: [Apollo 11 high-Sun controlled NAC mosaic A](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_ROI_APOLLO11HIA)
- qualifies: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/missions/artifacts.json); json-pointer: /observation_layers/0/missing_reason.
  SHA-256: f41f3ecc958c252b5942d7df9afd3a611601fc762a80555777a9231d70090134
  Excerpt: Product-level acquisition epochs have not yet been imported for every contributing pixel.
  Source nac-a11: [NAC_DTM_APOLLO11](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11)
  Source nac-a11-mosaic: [Apollo 11 high-Sun controlled NAC mosaic A](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_ROI_APOLLO11HIA)

Related claim IDs: a11-terrain-sampling, a11-terrain-datums, a11-rocks-illustrative

## Generated rocks are illustrative

Claim ID: a11-rocks-illustrative

Human review status was not recorded.

The scattered procedural rocks are synthetic display objects. Their shapes and positions do not form a measured rock inventory of Tranquility Base.

Evidence: illustrative; assessment: implementation-documented.
Applicability: model-capability; Applies to the procedural rock population, not to the underlying survey products or separately reconstructed equipment.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; No survey correspondence or positional error estimate is assigned to the synthetic population.

### Limitations

- A plausible rendered rock is not evidence that a corresponding rock occupies that position.

### Evidence records

- documents-implementation: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/missions/artifacts.json); json-pointer: /observation_layers/1/missing_reason.
  SHA-256: f41f3ecc958c252b5942d7df9afd3a611601fc762a80555777a9231d70090134
  Excerpt: Synthetic display objects, not a measured rock inventory.
- documents-implementation: [docs/terrain.md](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/docs/terrain.md); text: (whole text).
  SHA-256: d759100e704d6523b632fc1b95c01b9b3a85b211e235356d930897ded610d5a6
  Excerpt: The rock shapes and positions are generated.

Related claim IDs: a11-terrain-sampling, a11-orbital-imagery-time, a11-sandbox-footprints

## Visitor marks belong to Sandbox

Claim ID: a11-sandbox-footprints

Human review status was not recorded.

Visitor footprints, dust and their terrain deformation belong to Sandbox interaction time, independent of historical UTC. They are hidden outside Sandbox and are not reconstructed astronaut tracks.

Evidence: illustrative; assessment: implementation-documented.
Applicability: model-capability; This capability statement covers all modes: the marks are active in Sandbox and hidden in replay and Now.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The interactive disturbance is an illustrative model without site-specific footprint calibration.

### Limitations

- Historical Apollo footprint observations constrain parts of the model but do not identify a visitor mark as an observed feature.
- Changing scene UTC does not turn a visitor action into a historical event.

### Evidence records

- documents-implementation: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/missions/artifacts.json); json-pointer: /observation_layers/2/temporal_role.
  SHA-256: f41f3ecc958c252b5942d7df9afd3a611601fc762a80555777a9231d70090134
  Excerpt: Sandbox interaction time, independent of historical UTC. Marks, dust and their terrain deformation are hidden and dust is paused outside Sandbox; no astronaut-track reconstruction claim.
- qualifies: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/missions/artifacts.json); json-pointer: /observation_layers/2/missing_reason.
  SHA-256: f41f3ecc958c252b5942d7df9afd3a611601fc762a80555777a9231d70090134
  Excerpt: Interactive modeled disturbances, not observed astronaut tracks.

Related claim IDs: a11-terrain-sampling, a11-rocks-illustrative, a11-feeds-not-surface-calibration

## Local and global height references differ

Claim ID: a11-terrain-datums

Human review status was not recorded.

The close survey uses the Eagle centre sample as its height zero; the global LOLA grid uses a lunar reference sphere. Adding a coarse global height to every local height would introduce an unmeasured vertical tie.

Evidence: observation; assessment: source-linked.
Applicability: model-capability; Interpret heights with the datum declared by the requested product; no new global-to-local registration is claimed.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Product accuracy has not been propagated through datum adjustment and seam blending.

### Limitations

- Encoding resolution is not an uncertainty.
- The regional mesh has an additional declared height adjustment.

### Evidence records

- supports: [data/terrain/grids.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/terrain/grids.json); json-pointer: /grids/eagle/datum.
  SHA-256: e3a3ef001478ac4888b96277a6d228b110055f9432eea0af5d3657f865c19c0c
  Excerpt: Height relative to the Eagle centre sample.
  Source nac-a11: [NAC_DTM_APOLLO11](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11)
- qualifies: [docs/terrain.md](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/docs/terrain.md); text: (whole text).
  SHA-256: d759100e704d6523b632fc1b95c01b9b3a85b211e235356d930897ded610d5a6
  Excerpt: A coarse global sample at Eagle is about −1,922 m relative to the reference sphere. It is an areal terrain estimate at kilometre scale. Adding it to every close-survey height would introduce an unmeasured vertical tie.
  Source lola: [LDEM_4 V3.0, LRO-L-LOLA-4-GDR-V1.0](https://pds-geosciences.wustl.edu/lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/data/lola_gdr/cylindrical/img/ldem_4.lbl)
  Source nac-a11: [NAC_DTM_APOLLO11](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11)
- qualifies: [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/validation/plan.json); json-pointer: /layers/8/physical_accuracy_missing_reason.
  SHA-256: 09754cc3ce4e2417321ead7b653e103c86cf34162eb4adfb469d32b1531ff37a
  Excerpt: Product accuracy has not been propagated through the local datum shift and seam blending. Encoding resolution is not an uncertainty.
  Source nac-a11: [NAC_DTM_APOLLO11](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11)
  Source sldem: [SLDEM2015](https://pgda.gsfc.nasa.gov/products/67)

Related claim IDs: a11-terrain-sampling, a11-orbital-imagery-time

## Close survey sampling does not resolve bootprints

Claim ID: a11-terrain-sampling

Human review status was not recorded.

The close Apollo 11 terrain survey covers 512 by 512 metres using 2-metre elevation posts. Its finer 0.5-metre orbital image pixels do not establish elevation detail at that finer spacing.

Evidence: observation; assessment: source-linked.
Applicability: model-capability; Survey-derived sampling at the inspected revision; this is not a map of individually measured 1969 foot impressions.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Sampling and encoding increments do not supply a propagated height or registration uncertainty.

### Limitations

- Do not infer sub-grid topography from visual texture.
- Modern orbital surveys are not contemporaneous measurements of the 1969 scene.

### Evidence records

- supports: [docs/terrain.md](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/docs/terrain.md); text: (whole text).
  SHA-256: d759100e704d6523b632fc1b95c01b9b3a85b211e235356d930897ded610d5a6
  Excerpt: | Eagle stereo survey | 512 × 512 m around Apollo 11, 2 m posts | 257 × 257, signed 16-bit little-endian, 0.01 m/count. Row 0 points north. | Zero is the central Eagle sample. Quantization in centimetres describes storage precision. |
  Source nac-a11: [NAC_DTM_APOLLO11](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11)
- qualifies: [docs/model-guide.html](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/docs/model-guide.html); text: (whole text).
  SHA-256: 601988b0a2cf389378771088ce24f07c816069b09fe51db5ae3ad7414ac9a15f
  Excerpt: The close orbital photograph has finer, 0.5-metre pixels; image detail does not increase the resolution of the measured heights.
  Source nac-a11: [NAC_DTM_APOLLO11](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11)

Related claim IDs: a11-terrain-datums, a11-rocks-illustrative, a11-sandbox-footprints, a11-orbital-imagery-time
