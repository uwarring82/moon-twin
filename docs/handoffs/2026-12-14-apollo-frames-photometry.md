# Lunar photometry and comparison with Apollo 11 frames

14 December 2026 · agent implementation (Claude, with drafting and review help from an
external language model); no human review yet.

[Photograph comparison](../visual-fidelity.html#apollo-frames) ·
[Assumptions](../assumptions.html#lunar-photometry)

## What changed

- Regolith, surface fragments and dust use the Hapke model with macroscopic roughness
  (`explorer/photometry.mjs`), with the LROC WAC 643 nm parameters of the 1° cell that
  contains Tranquility Base. Equipment and Eagle are unchanged.
- The 2 m elevation model had a mound of about 0.8 m under the descent stage. The
  scene replaces it with a plane fitted to the surrounding ring (`explorer/terrain.js`).
  Stored grids are unchanged.
- `tools/capture_visuals.mjs` has three poses resembling AS11-40-5927, 5948 and 5878;
  captures and NASA frames are in `docs/visuals/2026-12-14-frames/`.

## What still differs from the photographs

1. Ground texture: no boot prints, few stones, little self-shadowed roughness (worst in 5878).
2. Eagle: flat foil and panel materials.
3. Experiments, flag and astronauts are not shown at the moonwalk times used.
4. Exposure and film tone are not calibrated; camera height and aim are chosen by eye.

## Checks

`node --test tools/check_*.mjs` (154 tests) and the Python checks of the publish
workflow pass on macOS with `TMPDIR` set to its resolved path (without that, a few
tests fail on the `/var` link). `tools/smoke_browser.mjs` times out on this Mac both
on this branch and on unchanged `d897a1f`, so the pull request's CI run is the browser
check. `capture_visuals.mjs` writes the PNGs on macOS but times out collecting the
response bodies for `capture.json`; the new captures therefore have no capture manifest,
only the hashes in `data/asset-provenance.tsv`.

## Next

An "originals" panel (photographs and documents for the selected place and time, also
without WebGL), then equipment geometry and materials, radio and film, and soil texture.
