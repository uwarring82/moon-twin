# Surface stones by size law, with cast shadows (2026-12-14)

## What changed

- `explorer/surface-clasts.mjs`: stones of 4 to 40 mm, their number by size
  following NASA SP-184 table 3-11 (Surveyor 1), each with a flat cast shadow set
  by the Sun's direction. `explorer/scene.js` passes the Sun direction.
- Values and limits: `data/models/surface-detail-v4.json` and
  [the assumptions register](../assumptions.html#surface-stones).
- Comparison image for AS11-40-5878 re-rendered in
  [visual fidelity](../visual-fidelity.html#apollo-frames).

## Measured and chosen

Only the size-frequency law is measured, and at another mare site. Positions,
shapes, tones, burial and shadow strength were chosen by eye.

## Still missing against the photograph

- The boot print at that station.
- The pitted, self-shadowed texture of the soil below 4 mm.
- The photograph's brighter exposure.
- Stones fade out beyond 2.5 to 3.5 m, so the middle ground stays smooth.

## Not checked

Frame time on phones: the two instanced draws submit up to 474,012 triangles,
about six times the previous pool.
