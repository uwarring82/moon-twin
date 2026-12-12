# Apollo 11 reconstruction · 12 December 2026

## Delivered capability

The earlier welcome-page handoff proposed completing the landed vehicle and registering surface evidence. This change supplies a complete but approximate source vehicle and the first imported spatial evidence layer.

- [Complete Eagle during the EVA](https://uwarring82.github.io/moon-twin/surface.html?mode=replay&time=1969-07-21T04:30:00Z): the native NASA/Michael D. Carbajal model, decoded offline for the browser. At the adopted ascent-ignition proxy the earlier descent derivative remains; before touchdown neither model appears. The existing time boundaries are unchanged.
- [Interactive site plan](https://uwarring82.github.io/moon-twin/docs/apollo11-site.html): eight equipment points, 235 Armstrong and 218 Aldrin route segments, 68 Hasselblad and 18 ALSCC photograph stations. The routes preserve all 1,100 source vertices as separate polylines. Source record order is not assumed to be chronological.
- Reference locations open in the 3D explorer through `feature=<stable-id>`. A cyan ring and mast are an annotation, with no physical collision or shadow. Instrument geometry and camera attitudes remain unresolved. The source plan is accessible through tables as well as the map, including on mobile.
- PSEP and LRRR now have mapped positions in `data/missions/artifacts.json`. Their deployment times remain unknown within the EVA interval. Selecting a known position cannot turn unknown historical presence into a known state.
- Native ZIP/PRJ/README files and the NASA GLB are retained. Source catalogue, assumptions, inventory and RO-Crate connect the native evidence, transformation scripts and derived products. No DOI or general licensing decision is introduced.

## Evidence and coordinate choices

The [LROC mapping product](https://data.lroc.im-ldi.com/lroc/view_rdr/SHAPEFILE_APOLLO_11), updated 2025-08-21, provides the spatial reconstruction. Its native lunar projection has radius 1,737,400 m, standard parallel 1° N and central meridian 180° E. Subtract the source LM x/y to obtain east/north metres; scene Z is minus north. The source LM differs from the published scene station by about 0.492 m east and 0.044 m north, 0.494 m in total. The applied single-anchor translation is a display registration, not a measured error bound or proof of absolute alignment. The mapping orthophoto M150361817 differs from the scene's M150368601; their local residual tie still needs validation. No source elevation or per-feature covariance is supplied. Millimetre output quantization does not establish accuracy. See [registration method](../apollo11-registration.md) and [native manifest](../../data/sites/apollo11/manifest.json).

The [NASA model](https://science.nasa.gov/3d-resources/apollo-lunar-module/) is visualization geometry, not a surveyed Eagle pose. All 97,588 source triangles, materials and image bytes are retained in a 14-primitive browser derivative. Native Draco geometry is decoded with pinned DracoPy 2.2.0 and NumPy 2.3.5. Both vehicle states retain the previous scale 1.46, yaw −π/2 and −0.145 m centre offset. The lower outer structure is fitted to terrain; upper hardware stays rigid. Mission-specific MESA/antenna/hatch configuration, tilt, flight dynamics, pad-clearance delay and later condition are unresolved. See [model manifest](../../data/models/eagle/manifest.json) and [reproduction](../../data/models/eagle/README.md).

The complete-EVA map and selected spatial cursors are explicitly separate from historical surface presence. No equipment mesh, timestamped astronaut animation or measured bootprint layer has been synthesized. In particular SWC foil retrieval and later flag condition cannot be inferred merely from their mapped coordinates. Photographic stations identify image groups and source GET strings, not lens calibration or full camera poses.

## Reproduction and verification

From the repository root:

```sh
python3 -B tools/import_apollo11_site.py --check
python3 -B tools/check_apollo11_site.py
node --test tools/check_*.mjs
python3 -B tools/check.py
python3 -B tools/check_observations.py
python3 -B tools/check_metadata.py
python3 -B tools/fetch_observations.py --check
python3 -B tools/build_metadata.py --check
python3 -B tools/check_fair.py
python3 -B tours/build_transcripts.py --check
python3 -B tools/check_publication.py
```

The import reproduces byte-for-byte from the retained native archive using Python's standard library. The local science/import/metadata suites pass 122 tests (52 Python and 70 Node). The separate optional model-decoder regeneration also matched byte-for-byte. The ordinary CI does not need the decoder; it verifies retained native/derived hashes, all triangle indices and finite positions, source materials/images, frame compatibility and the exact history boundaries.

The publication workflow adds rendered checks for the site plan at desktop and mobile widths, each layer toggle, LRRR selection and navigation, preserved unknown deployment states, exact ascent URL boundaries, live forward/reverse switching and rendered pixel restoration. It retains `apollo11-site-desktop.png`, `apollo11-site-mobile.png`, `eagle-landed.png`, `eagle-descent.png` alongside the existing browser evidence. [The initial integrated CI passed all checks at c847980](https://github.com/uwarring82/moon-twin/actions/runs/48981349531), including Chromium. Manual screenshot inspection then identified a clipped TV label and upper antenna; the following revision brings the label inside the map and aims the Eagle viewpoint 3 m above ground to frame the complete vehicle. Local Chromium could not launch because this runtime's wrapper points to a missing executable; use the [Actions result and retained screenshots](https://github.com/uwarring82/moon-twin/actions/workflows/publish.yml) for browser verification of the exact revision. Media and link checks pass locally. Existing narrated films remain the earlier recorded snapshot.

## Recommended next work

1. Select and retain a small set of primary Apollo images with image IDs, scan versions, camera/lens metadata and explicit source rights. Predeclare calibration images and held-out views before fitting.
2. Fit camera attitudes and terrain/equipment control points, including a comparison of the two LROC orthophotos. Report residuals and covariance; do not call the LM translation an independently validated registration.
3. Use mission engineering records and photographs to reconstruct PSEP, LRRR and other instrument geometry/configuration. Constrain Eagle tilt, yaw and visible hardware state, preserving any ambiguity.
4. Link mapped GET records to verified event chronology with documented uncertainties. Keep unmapped activity and deployment intervals unresolved; do not interpolate all route segments into apparently exact tracking.
5. Add an observational benchmark with projected feature and shadow residuals from held-out images. Shape-preservation tests and visually plausible lighting do not demonstrate physical photographic accuracy.

The broader scientific roadmap remains in [issue #1](https://github.com/uwarring82/moon-twin/issues/1). This increment completes an evidence-bearing reconstruction layer; it does not close the roadmap's terrain, photometry, environment or measurement-validation work.
