# Apollo 11 flag

Historical presence, supported standing interval and unresolved post-ascent pose of the flag at Tranquility Base.

This reviewed Apollo 11 subset is a resource-retrieval prototype. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:c7a808db30a9a18d7b9391ccce839b86d44d3377c89927eb14d857e581a57bfa
Review baseline: 55cc6bd5ede11da485a342bd448b8404339ded14

## The flag was left on the Moon

Claim ID: a11-flag-left-behind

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

- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/55cc6bd5ede11da485a342bd448b8404339ded14/data/missions/artifacts.json); json-pointer: /artifacts/5/states/3/evidence.
  SHA-256: 02b15a52a664bdacfe3fd1550a450ad8065a9b5d6431b094a8531e122144a5d2
  Excerpt: flag left behind; Aldrin reported toppling during liftoff, but film does not independently record it. Current pose and fabric condition unresolved. Ignition time bounds the display transition, not a measured fall instant.
  Source a11-flag-history: [John Uri, NASA JSC: Flag Day — Flying High](https://www.nasa.gov/history/flag-day-flying-high-the-stars-and-stripes-in-space/)
- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/55cc6bd5ede11da485a342bd448b8404339ded14/data/missions/artifacts.json); json-pointer: /artifacts/5/states/3/surface_present.
  SHA-256: 02b15a52a664bdacfe3fd1550a450ad8065a9b5d6431b094a8531e122144a5d2
  Excerpt: true
  Source a11-flag-history: [John Uri, NASA JSC: Flag Day — Flying High](https://www.nasa.gov/history/flag-day-flying-high-the-stars-and-stripes-in-space/)

Related claim IDs: a11-flag-pose-unresolved, a11-flag-standing-interval

## The post-ascent flag pose is unresolved

Claim ID: a11-flag-pose-unresolved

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

- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/55cc6bd5ede11da485a342bd448b8404339ded14/data/missions/artifacts.json); json-pointer: /artifacts/5/states/3/evidence.
  SHA-256: 02b15a52a664bdacfe3fd1550a450ad8065a9b5d6431b094a8531e122144a5d2
  Excerpt: flag left behind; Aldrin reported toppling during liftoff, but film does not independently record it. Current pose and fabric condition unresolved. Ignition time bounds the display transition, not a measured fall instant.
  Source a11-flag-history: [John Uri, NASA JSC: Flag Day — Flying High](https://www.nasa.gov/history/flag-day-flying-high-the-stars-and-stripes-in-space/)
- documents-implementation: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/55cc6bd5ede11da485a342bd448b8404339ded14/data/missions/artifacts.json); json-pointer: /artifacts/5/rendering.
  SHA-256: 02b15a52a664bdacfe3fd1550a450ad8065a9b5d6431b094a8531e122144a5d2
  Excerpt: Approximate upright flag only before ascent when standing is documented. After ascent the original mapped position can be annotated, but no upright or arbitrary fallen mesh is asserted; the flag was left on the Moon.

Related claim IDs: a11-flag-left-behind, a11-event-time-precision

## Standing flag in the supported pre-ascent interval

Claim ID: a11-flag-standing-interval

Moon Twin permits an upright flag reconstruction after the end of the EVA and before ascent. Predeparture photographs support a standing flag, but its orientation changed overnight and the fixed modeled pose is approximate.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: historical-state; Start inclusive, end exclusive. EVA end is the conservative visibility boundary, not the measured planting instant.
Interval: 1969-07-21T05:11:13.000Z to 1969-07-21T17:54:00.790Z; specified end is exclusive.
Modes: replay, sandbox.
Uncertainty: unknown; The exact deployment time and a pose valid throughout the interval are unresolved.

### Limitations

- The standing mesh is a photographic approximation.
- The flag may already have been deployed during the preceding EVA; unresolved deployment must not be interpreted as absence.

### Evidence records

- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/55cc6bd5ede11da485a342bd448b8404339ded14/data/missions/artifacts.json); json-pointer: /artifacts/5/states/2/evidence.
  SHA-256: 02b15a52a664bdacfe3fd1550a450ad8065a9b5d6431b094a8531e122144a5d2
  Excerpt: photographs establish a standing flag before departure; pose changed overnight, so the fixed modeled pose is approximate
  Source a11-equipment-photogrammetry: [Pustynski and Jones: Photogrammetric Analysis of Apollo 11 Imagery](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11Photogrammetry.html)
  Source a11-predeparture-photography: [NASA: 50 Years Ago: Apollo 11 — The Journey Home](https://www.nasa.gov/history/50-years-ago-apollo-11-the-journey-home/)
- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/55cc6bd5ede11da485a342bd448b8404339ded14/data/missions/artifacts.json); json-pointer: /artifacts/5/states/2/valid_from.
  SHA-256: 02b15a52a664bdacfe3fd1550a450ad8065a9b5d6431b094a8531e122144a5d2
  Excerpt: 1969-07-21T05:11:13.000Z
  Source a11-report: [Apollo 11 Mission Report, MSC-00171](https://www.nasa.gov/wp-content/uploads/static/apollo50th/pdf/A11_MissionReport.pdf)
- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/55cc6bd5ede11da485a342bd448b8404339ded14/data/missions/artifacts.json); json-pointer: /artifacts/5/states/2/valid_until.
  SHA-256: 02b15a52a664bdacfe3fd1550a450ad8065a9b5d6431b094a8531e122144a5d2
  Excerpt: 1969-07-21T17:54:00.790Z
  Source a11-chronology: [Apollo 11 Timeline, SP-4029](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm)

Related claim IDs: a11-flag-left-behind, a11-flag-pose-unresolved, a11-event-time-precision

