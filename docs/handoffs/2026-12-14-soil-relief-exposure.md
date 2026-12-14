# Soil relief and camera-like exposure

14 December 2026 · agent implementation (Claude); no human review yet.

[Photograph comparison](../visual-fidelity.html#apollo-frames) ·
[Relief assumptions](../assumptions.html#surface-relief-v5) ·
[Exposure assumptions](../assumptions.html#camera-exposure)

## What changed

- The sunlit ground view is exposed like a camera (`explorer/photometry.mjs`):
  views across the Sun are brighter, views along the sunlight slightly darker.
- Soil relief uses simplex noise with roughness following a published 1 cm RMS
  slope of about 8°, so the low Sun leaves small shadows.
- The ground is smoothed inside the nearest boot prints, which makes them
  stand out.

## Open

- Judgement of the look by the owner; frame time on a phone or modest desktop.
- The soil still lacks clods, deeper pits and churned patches.
- The photometry's sub-pixel roughness and the resolved relief may overlap.
