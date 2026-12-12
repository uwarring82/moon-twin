# Eagle lunar module

Time-dependent landed and departed states, the available rendered geometry and limits of the adopted event boundaries.

This reviewed Apollo 11 subset is a resource-retrieval prototype. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:c7a808db30a9a18d7b9391ccce839b86d44d3377c89927eb14d857e581a57bfa
Review baseline: 55cc6bd5ede11da485a342bd448b8404339ded14

## Descent stage remains after ascent

Claim ID: a11-eagle-after-ascent

At the adopted ascent-ignition boundary, the ascent stage changes to departed while the descent stage remains at the site. Moon Twin then displays its descent-stage reconstruction.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: historical-state; The open-ended interval describes the historical state retained by the registry; later hardware condition is unresolved.
Interval: 1969-07-21T17:54:00.790Z to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Pad-clearance delay and later descent-stage condition are not resolved.

### Limitations

- Engine ignition is a departure proxy.
- Scale, ground seating and pose remain approximate.

### Evidence records

- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/55cc6bd5ede11da485a342bd448b8404339ded14/data/missions/artifacts.json); json-pointer: /artifacts/0/states/2.
  SHA-256: 02b15a52a664bdacfe3fd1550a450ad8065a9b5d6431b094a8531e122144a5d2
  Excerpt: {"evidence": "historical-presence; later condition unresolved", "source_ids": ["a11-chronology"], "state": "descent-stage-remains", "surface_present": true, "valid_from": "1969-07-21T17:54:00.790Z", "valid_until": null}
  Source a11-chronology: [Apollo 11 Timeline, SP-4029](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm)
- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/55cc6bd5ede11da485a342bd448b8404339ded14/data/missions/artifacts.json); json-pointer: /artifacts/1/states/2.
  SHA-256: 02b15a52a664bdacfe3fd1550a450ad8065a9b5d6431b094a8531e122144a5d2
  Excerpt: {"evidence": "engine-ignition proxy for departure", "source_ids": ["a11-chronology"], "state": "departed", "surface_present": false, "valid_from": "1969-07-21T17:54:00.790Z", "valid_until": null}
  Source a11-chronology: [Apollo 11 Timeline, SP-4029](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm)
- documents-implementation: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/55cc6bd5ede11da485a342bd448b8404339ded14/data/missions/artifacts.json); json-pointer: /artifacts/0/rendering.
  SHA-256: 02b15a52a664bdacfe3fd1550a450ad8065a9b5d6431b094a8531e122144a5d2
  Excerpt: Complete NASA lunar-module model while landed; existing descent-stage derivative after ascent. Scale and terrain seating are approximate; hardware condition is not resolved.

Related claim IDs: a11-eagle-landed-geometry, a11-event-time-precision

## Complete vehicle during the landed interval

Claim ID: a11-eagle-landed-geometry

Between the adopted touchdown and ascent boundaries, Eagle's ascent stage is attached to the descent stage and Moon Twin renders the complete NASA lunar-module geometry.

Evidence: historical-reconstruction; assessment: implementation-documented.
Applicability: historical-state; The state interval is start inclusive and end exclusive; model availability describes the inspected repository revision.
Interval: 1969-07-20T20:17:39.900Z to 1969-07-21T17:54:00.790Z; specified end is exclusive.
Modes: replay, sandbox.
Uncertainty: unknown; Surveyed attitude, mission-specific configuration and absolute registration accuracy remain unresolved.

### Limitations

- Complete source geometry does not establish an as-flown survey or calibrated pose.
- The imported model does not provide an ascent trajectory.

### Evidence records

- supports: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/55cc6bd5ede11da485a342bd448b8404339ded14/data/missions/artifacts.json); json-pointer: /artifacts/1/states/1.
  SHA-256: 02b15a52a664bdacfe3fd1550a450ad8065a9b5d6431b094a8531e122144a5d2
  Excerpt: {"evidence": "event-reconstruction", "source_ids": ["a11-touchdown", "a11-chronology"], "state": "attached", "surface_present": true, "valid_from": "1969-07-20T20:17:39.900Z", "valid_until": "1969-07-21T17:54:00.790Z"}
  Source a11-touchdown: [Apollo Mission 11 trajectory reconstruction and postflight analysis, volume 1, table 7.1](https://ntrs.nasa.gov/citations/19700014995)
  Source a11-chronology: [Apollo 11 Timeline, SP-4029](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm)
- documents-implementation: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/55cc6bd5ede11da485a342bd448b8404339ded14/data/missions/artifacts.json); json-pointer: /artifacts/1/rendering.
  SHA-256: 02b15a52a664bdacfe3fd1550a450ad8065a9b5d6431b094a8531e122144a5d2
  Excerpt: Complete NASA lunar-module geometry is shown while attached, using the existing scale and pose convention. Mission-specific configuration, surveyed attitude and an ascent trajectory are unresolved.

Related claim IDs: a11-eagle-after-ascent, a11-event-time-precision

## Reported event digits are not timing error bars

Claim ID: a11-event-time-precision

Moon Twin retains reported mission-event precision but does not infer a timing uncertainty from the number of digits. Ascent engine ignition is used as the departure boundary without a resolved pad-clearance delay.

Evidence: project-status; assessment: implementation-documented.
Applicability: model-capability; A rule for interpreting the historical registry at this code revision, not an assertion that all event instants are equally precise.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Formal event-time uncertainties and pad-clearance delay are absent.

### Limitations

- Reported temporal resolution and physical uncertainty are distinct.

### Evidence records

- qualifies: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/55cc6bd5ede11da485a342bd448b8404339ded14/data/missions/artifacts.json); json-pointer: /time_convention.
  SHA-256: 02b15a52a664bdacfe3fd1550a450ad8065a9b5d6431b094a8531e122144a5d2
  Excerpt: NASA GMT event times displayed as UTC; decimal precision is retained, uncertainty is not inferred from it.
  Source a11-touchdown: [Apollo Mission 11 trajectory reconstruction and postflight analysis, volume 1, table 7.1](https://ntrs.nasa.gov/citations/19700014995)
  Source a11-chronology: [Apollo 11 Timeline, SP-4029](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm)
- qualifies: [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/55cc6bd5ede11da485a342bd448b8404339ded14/data/missions/artifacts.json); json-pointer: /events/3/uncertainty_note.
  SHA-256: 02b15a52a664bdacfe3fd1550a450ad8065a9b5d6431b094a8531e122144a5d2
  Excerpt: Adopted ascent-engine ignition boundary, GET 124:22:00.79 from range zero 1969-07-16T13:32:00Z; no resolved pad-clearance delay.
  Source a11-chronology: [Apollo 11 Timeline, SP-4029](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm)

Related claim IDs: a11-eagle-landed-geometry, a11-eagle-after-ascent, a11-flag-pose-unresolved

