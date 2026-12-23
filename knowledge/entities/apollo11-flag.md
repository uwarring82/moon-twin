# Apollo 11 flag

Historical presence, supported standing interval and unresolved post-ascent pose of the flag at Tranquility Base.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:0d7de915a99474ede3cdabcb1d6b7d3f115dc53eec2f097c7e802f19896abf92
Default source revision: 02f212b3bf788b5d4d3770867a567c5d5101ce89

## The flag was left on the Moon

Claim ID: a11-flag-left-behind

Human review status was not recorded.

The Apollo 11 flag was left on the Moon when the astronauts departed. Historical presence does not establish its later pose or fabric condition.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: historical-state; The open-ended registry interval records historical presence after departure; it is not continuing observation of the material.
Interval: 1969-07-21T17:54:00.790Z to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Current physical condition is unresolved; there is no numerical uncertainty or condition estimate.

### Limitations

- The ascent-ignition boundary is a display proxy, not a measured flag-fall instant.
- Do not infer an upright flag from surface_present=true.

### Evidence records

- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/missions/artifacts.json); json-pointer: /artifacts/5/states/4/evidence.
  SHA-256: f41f3ecc958c252b5942d7df9afd3a611601fc762a80555777a9231d70090134
  Excerpt: flag left behind; Aldrin reported toppling during liftoff, but film does not independently record it. Current pose and fabric condition unresolved. Ignition time bounds the display transition, not a measured fall instant.
  Source a11-flag-history: [John Uri, NASA JSC: Flag Day — Flying High](https://www.nasa.gov/history/flag-day-flying-high-the-stars-and-stripes-in-space/)
- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/missions/artifacts.json); json-pointer: /artifacts/5/states/4/surface_present.
  SHA-256: f41f3ecc958c252b5942d7df9afd3a611601fc762a80555777a9231d70090134
  Excerpt: true
  Source a11-flag-history: [John Uri, NASA JSC: Flag Day — Flying High](https://www.nasa.gov/history/flag-day-flying-high-the-stars-and-stripes-in-space/)

Related claim IDs: a11-flag-pose-unresolved, a11-flag-standing-interval

## The post-ascent flag pose is unresolved

Claim ID: a11-flag-pose-unresolved

Human review status was not recorded.

Aldrin reported that the flag toppled during liftoff, but the ascent film does not independently record the fall. Moon Twin hides the upright mesh after ascent because the subsequent pose is unresolved, not because the flag was removed.

Evidence: historical-reconstruction; assessment: accuracy-indeterminate.
Applicability: historical-state; The unresolved pose applies to the recorded post-ascent state; no current photograph or pose measurement is supplied.
Interval: 1969-07-21T17:54:00.790Z to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Later orientation, fabric condition and exact fall time are not measured in this reconstruction.

### Limitations

- Probably toppled is not an independently observed final pose.
- An absent mesh must not be interpreted as evidence that the physical object is absent.

### Evidence records

- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/missions/artifacts.json); json-pointer: /artifacts/5/states/4/evidence.
  SHA-256: f41f3ecc958c252b5942d7df9afd3a611601fc762a80555777a9231d70090134
  Excerpt: flag left behind; Aldrin reported toppling during liftoff, but film does not independently record it. Current pose and fabric condition unresolved. Ignition time bounds the display transition, not a measured fall instant.
  Source a11-flag-history: [John Uri, NASA JSC: Flag Day — Flying High](https://www.nasa.gov/history/flag-day-flying-high-the-stars-and-stripes-in-space/)
- documents-implementation: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/missions/artifacts.json); json-pointer: /artifacts/5/rendering.
  SHA-256: f41f3ecc958c252b5942d7df9afd3a611601fc762a80555777a9231d70090134
  Excerpt: Approximate upright flag only before ascent when standing is documented. After ascent the original mapped position can be annotated, but no upright or arbitrary fallen mesh is asserted; the flag was left on the Moon.

Related claim IDs: a11-flag-left-behind, a11-event-time-precision

## Standing flag in the supported pre-ascent interval

Claim ID: a11-flag-standing-interval

Human review status was not recorded.

Moon Twin permits an upright flag reconstruction from the station time of AS11-40-5874, which shows the flag standing, until ascent. Photographs support a standing flag, but its orientation changed overnight and the fixed modeled pose is approximate.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: historical-state; Start inclusive, end exclusive. The start is a display threshold taken from a photo-station time; it is neither the measured planting instant nor a strict bound on it.
Interval: 1969-07-21T03:43:51.000Z to 1969-07-21T17:54:00.790Z; specified end is exclusive.
Modes: replay, sandbox.
Uncertainty: unknown; The planting instant and a pose valid throughout the interval are unresolved; the station time covers a group of frames.

### Limitations

- The standing mesh is a photographic approximation.
- The flag may have been planted before this interval; unresolved deployment must not be interpreted as absence.

### Evidence records

- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/missions/artifacts.json); json-pointer: /artifacts/5/states/2/evidence.
  SHA-256: f41f3ecc958c252b5942d7df9afd3a611601fc762a80555777a9231d70090134
  Excerpt: standing in AS11-40-5874; station time of that frame, used as a display threshold; not a strict bound
  Source a11-frame-5874: [AS11-40-5874](https://images.nasa.gov/details/as11-40-5874)
- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/missions/artifacts.json); json-pointer: /artifacts/5/states/2/valid_from.
  SHA-256: f41f3ecc958c252b5942d7df9afd3a611601fc762a80555777a9231d70090134
  Excerpt: 1969-07-21T03:43:51.000Z
  Source a11-frame-5874: [AS11-40-5874](https://images.nasa.gov/details/as11-40-5874)
- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/missions/artifacts.json); json-pointer: /artifacts/5/states/3/evidence.
  SHA-256: f41f3ecc958c252b5942d7df9afd3a611601fc762a80555777a9231d70090134
  Excerpt: photographs establish a standing flag before departure; pose changed overnight, so the fixed modeled pose is approximate
  Source a11-equipment-photogrammetry: [Pustynski and Jones: Photogrammetric Analysis of Apollo 11 Imagery](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11Photogrammetry.html)
  Source a11-predeparture-photography: [NASA: 50 Years Ago: Apollo 11 — The Journey Home](https://www.nasa.gov/history/50-years-ago-apollo-11-the-journey-home/)
- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/missions/artifacts.json); json-pointer: /artifacts/5/states/3/valid_until.
  SHA-256: f41f3ecc958c252b5942d7df9afd3a611601fc762a80555777a9231d70090134
  Excerpt: 1969-07-21T17:54:00.790Z
  Source a11-chronology: [Apollo 11 Timeline, SP-4029](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm)

Related claim IDs: a11-flag-left-behind, a11-flag-pose-unresolved, a11-event-time-precision
