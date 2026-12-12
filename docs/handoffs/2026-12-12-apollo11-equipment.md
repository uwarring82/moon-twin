# Apollo 11 equipment reconstruction · 12 December 2026

## Delivered capability

This continues the complete-Eagle and LROC-mapping increment. Four procedural models now use the imported horizontal anchors and a machine-readable dimension/evidence manifest:

- [Westinghouse lunar TV camera and tripod](https://uwarring82.github.io/moon-twin/surface.html?mode=replay&time=1969-07-21T18:00:00Z&feature=tv-camera).
- [100-element laser ranging reflector](https://uwarring82.github.io/moon-twin/surface.html?mode=replay&time=1969-07-21T18:00:00Z&feature=lrrr).
- [Passive Seismic Experiment Package](https://uwarring82.github.io/moon-twin/surface.html?mode=replay&time=1969-07-21T18:00:00Z&feature=psep), including its two deployed solar arrays, sensor, thermal blanket and antenna.
- [Standing flag before ascent](https://uwarring82.github.io/moon-twin/surface.html?mode=replay&time=1969-07-21T06:00:00Z&feature=flag), with static supported cloth.

The [public equipment guide](../apollo11-equipment.html) explains each object, its sources and its limitations. The existing welcome page, Apollo guide, site plan and explorer link to it. Close visitor views make the smaller hardware inspectable. A selected model keeps the cyan mapped-point ring, while the annotation mast/head are hidden to avoid obscuring it. These visitor views are display choices, not reconstructed historical camera poses.

## Scientific inputs and uncertainty

The [manifest](../../data/models/apollo11-equipment/manifest.json) is the numerical input to [equipment.mjs](../../explorer/equipment.mjs). Each principal parameter is classified as mission design, published photogrammetry, qualification-hardware analogue or illustrative geometry. Unprovided uncertainties remain null. Source locators, the generated source inventory and RO-Crate connect the constraints, generator and historical/site registries.

The television camera body uses the flight press-kit dimensions. ILRS and JPL constrain the LRRR panel, apertures and 10 × 10 arrangement. Pustynski and Jones’s original photogrammetry, hosted by NASA, supplies deployed PSEP panel spans and the approximate flag geometry. Smithsonian qualification hardware supplies an analogue sensor envelope. The renderer does not copy external source figures or mesh assets. Colors, solar-cell patterns, supports and folds are schematic.

The horizontal positions still inherit the single-LM LROC translation; no new absolute registration or covariance is established. The reflector’s westward tilt approximates the mean Earth direction, not a surveyed optical alignment. PSEP’s rigid assembly is lifted only enough to clear the rendered terrain at its vertices, preserving the panel dimensions and tilt; its blanket and feet meet the display ground. That correction is a display derivation, not measured equipment height or contact geometry. See the [assumptions](../assumptions.html#apollo11-equipment) and [technical note](../apollo11-equipment.md).

## History and the flag

All four deployments remain conservatively unresolved during the reported EVA interval, 02:39:33–05:11:13 UTC on 21 July 1969. Their geometry appears when deployment is known to have completed. This common display boundary is not a claim that deployment was simultaneous. Stowed, tripod-moving and hand-carried configurations are outside this layer.

The planted flag was left on the Moon. NASA reports Aldrin’s account of seeing it knocked over at liftoff; the ascent film does not independently record that event. Before the adopted ascent boundary the upright model is available. Afterward the artifact remains historically present but its pose is unresolved, so no arbitrary fallen geometry is created. The original anchor is still selectable. NASA also documents that the flag changed orientation before departure, making the fixed pre-ascent pose approximate.

PSEP’s recorded cessation of response at 04:00 UT on 25 August 1969 is a separate historical state. Its model remains physically present; it is not shown as returning current telemetry. Modern-epoch instrument shapes reconstruct the deployed configuration and do not establish later material condition or LRRR optical response.

## Verification

Run the normal repository gates described in [HANDOFF.md](../../HANDOFF.md). Equipment-specific checks are:

```sh
node --test tools/check_equipment.mjs tools/check_history.mjs tools/check_site_reference.mjs
python3 -B tools/build_metadata.py --check
python3 -B tools/check_metadata.py
python3 -B tools/check_fair.py
node tools/smoke_browser.mjs http://127.0.0.1:8000/
```

All 134 local science/import/metadata checks pass (52 Python and 82 Node), including 17 focused equipment/history/reference tests. Import reproduction, retained observation integrity, FAIR metadata, transcripts, film streams and publication links pass. The focused checks cover source dimensions, the 100-reflector count, solar-panel spans and tilt, finite geometry, parameter evidence completeness, actual-terrain clearance, mapped-coordinate conversion, exact history boundaries and reverse transitions. The browser gate includes desktop views of all four models, a mobile seismometer view and desktop/mobile equipment-guide checks. Blocking the equipment manifest must hide all physical models, report unavailable data and preserve the independent spatial reference marker.

Review corrected two important integration issues: equipment now follows every simulated frame instead of the throttled textual clock; and the PSEP hardware clears the terrain without stretching its source-derived panels. Geometry creation rejects missing dimensions and incompatible anchors. The local runtime lacks the Chromium executable; actual browser verification and retained screenshots come from the [publication workflow](https://github.com/uwarring82/moon-twin/actions/workflows/publish.yml). Narrated films remain earlier recorded snapshots.

## Next work

1. Retain primary Apollo image IDs, scan versions and camera/lens metadata. Predeclare calibration images and independent validation views before fitting. Published photogrammetry already used as a model input cannot be treated as independent evidence of the resulting dimensions.
2. Fit instrument attitudes, Eagle pose and local terrain registration, including the two different LROC orthophotos. Report image-space feature/shadow residuals and covariance rather than interpreting visual detail as accuracy.
3. Use verified event chronology to tighten individual deployment intervals and represent moved/stowed configurations where evidence permits. Keep probable flag toppling distinct from a measured fall instant or later pose.
4. Add LRRR return and seismic-response models only with explicit instrument observations and their own validation operators. The present geometries do not simulate either response.

The broader scientific roadmap remains open in [issue #1](https://github.com/uwarring82/moon-twin/issues/1).
