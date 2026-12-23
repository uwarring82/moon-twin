# Spacecraft observation context

Upstream and archived spacecraft measurements, their coverage and quality policies, and their separation from lunar-surface inference.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:e0b1878287fa74885f43b47a91039283e4683dbfcf799e5ce1e73cc6103d424d
Default source revision: 02f212b3bf788b5d4d3770867a567c5d5101ce89

## ARTEMIS replay has a bounded observation interval

Claim ID: a11-artemis-replay-coverage

Human review status was not recorded.

The bundled ARTEMIS P1 replay supplies spacecraft field and position context only from 06:58:00 UTC inclusive to 07:00:00 UTC exclusive on 14 March 2025. It is not a lunar surface measurement and is not extrapolated to other epochs.

Evidence: observation; assessment: source-linked.
Applicability: observation-coverage; Coverage is start inclusive and end exclusive. Individual sample availability also depends on native timestamps, quality and maximum-gap policy.
Interval: 2025-03-14T06:58:00Z to 2025-03-14T07:00:00Z; specified end is exclusive.
Modes: replay.
Uncertainty: unknown; The retained fixture does not establish lunar-surface accuracy or propagation uncertainty.

### Limitations

- No interpolation or extrapolation outside coverage.
- This interval does not provide a matching spacecraft feed for the Apollo 11 scene in 1969.

### Evidence records

- supports: [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/environment/streams.json); json-pointer: /replay/coverage.
  SHA-256: da51e01db2bdbb27d979613b517d41b38a01a0a35642c0ba5273d8661dbe95ea
  Excerpt: {"end": "2025-03-14T07:00:00Z", "end_exclusive": true, "start": "2025-03-14T06:58:00Z"}
  Source artemis-plasma: [ARTEMIS P1 and P2 merged near-Moon data](https://spdf.gsfc.nasa.gov/research/lunasox/Data_browser.html)
- supports: [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/environment/streams.json); json-pointer: /replay/location.
  SHA-256: da51e01db2bdbb27d979613b517d41b38a01a0a35642c0ba5273d8661dbe95ea
  Excerpt: ARTEMIS P1 / THEMIS-B spacecraft trajectory; not a lunar surface measurement.
  Source artemis-plasma: [ARTEMIS P1 and P2 merged near-Moon data](https://spdf.gsfc.nasa.gov/research/lunasox/Data_browser.html)
- qualifies: [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/environment/streams.json); json-pointer: /replay/selection.
  SHA-256: da51e01db2bdbb27d979613b517d41b38a01a0a35642c0ba5273d8661dbe95ea
  Excerpt: Newest sample at or before the scene UTC, within the series maximum gap and requested product coverage. A flagged or missing sample is unavailable, without silently backfilling an older good value. No interpolation or extrapolation outside coverage.
  Source artemis-plasma: [ARTEMIS P1 and P2 merged near-Moon data](https://spdf.gsfc.nasa.gov/research/lunasox/Data_browser.html)

Related claim IDs: a11-feeds-not-surface-calibration, a11-b002-physical-accuracy-unknown

## Observation feeds do not calibrate the surface gauges

Claim ID: a11-feeds-not-surface-calibration

Human review status was not recorded.

The available observation feeds provide spacecraft context. Existing temperature, argon and footprint simulations remain illustrative models; their outputs do not become measurements or calibrated lunar-surface estimates when a feed is available.

Evidence: project-status; assessment: implementation-documented.
Applicability: model-capability; Applies across modes; Sandbox applies no observational feed as a measurement or calibrated forcing.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; No calibrated spacecraft-to-surface observation operator is available for these extracts.

### Limitations

- The two-minute ARTEMIS fixture is not held-out validation of the surface models.
- Future coupling needs an explicitly validated transport and observation operator.

### Evidence records

- documents-implementation: [docs/observation-streams.md](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/docs/observation-streams.md); text: (whole text).
  SHA-256: a58865dc34fb8444e23b89e51a0cff8c9cc9f694a993f4e155da79ea954661b8
  Excerpt: Existing temperature, argon and footprint simulations remain illustrative models. Their values do not become observations when an external feed is available.
- qualifies: [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/validation/plan.json); json-pointer: /layers/3/physical_accuracy_missing_reason.
  SHA-256: 09754cc3ce4e2417321ead7b653e103c86cf34162eb4adfb469d32b1531ff37a
  Excerpt: These extracts supply no per-sample uncertainty and no calibrated lunar-surface observation operator. The two-minute ARTEMIS fixture contains no plasma particle distribution and is not a held-out surface-model validation.
  Source noaa-swpc-rtsw: [Real-Time Solar Wind replacement operational JSON products](https://www.spaceweather.gov/products/solar-wind)
  Source artemis-plasma: [ARTEMIS P1 and P2 merged near-Moon data](https://spdf.gsfc.nasa.gov/research/lunasox/Data_browser.html)
- documents-implementation: [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/environment/streams.json); json-pointer: /sandbox/description.
  SHA-256: da51e01db2bdbb27d979613b517d41b38a01a0a35642c0ba5273d8661dbe95ea
  Excerpt: Existing illustrative surface and exosphere models; no observational feed is applied as a measurement or calibrated forcing.

Related claim IDs: a11-noaa-upstream-context, a11-artemis-replay-coverage, a11-argon-not-ambient-pressure, a11-temperature-accuracy-unknown, a11-sandbox-footprints

## Active, quality and freshness have different meanings

Claim ID: a11-noaa-quality-and-age

Human review status was not recorded.

NOAA active selects the provider's operational spacecraft and is not a quality flag. Nonzero flags are excluded from usable selections; zero flags are provisional, missing flags remain unassessed, and old observations remain stale even after a new retrieval.

Evidence: project-status; assessment: implementation-documented.
Applicability: model-capability; These are declared selection policies at the inspected revision, not physical accuracy thresholds.
Interval: not specified to not specified; specified end is exclusive.
Modes: now.
Uncertainty: unknown; Absent per-sample uncertainty remains unknown; operational flags do not replace it.

### Limitations

- A recent download cannot make an old acquisition fresh.
- Zero quality flags do not establish validated science quality.

### Evidence records

- documents-implementation: [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/environment/streams.json); json-pointer: /now/selection.
  SHA-256: da51e01db2bdbb27d979613b517d41b38a01a0a35642c0ba5273d8661dbe95ea
  Excerpt: Retain the provider-selected active spacecraft independently for each product and timestamp. Never infer quality from active. Reject conflicting duplicates or multiple active sources at one timestamp.
  Source noaa-swpc-rtsw: [Real-Time Solar Wind replacement operational JSON products](https://www.spaceweather.gov/products/solar-wind)
- documents-implementation: [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/environment/streams.json); json-pointer: /now/quality_policy.
  SHA-256: da51e01db2bdbb27d979613b517d41b38a01a0a35642c0ba5273d8661dbe95ea
  Excerpt: Retain all provider flags. Nonzero flags are conservatively flagged and excluded from usable selections; zero flags are provisional, not validated science quality. Missing flags remain unassessed. Null measurements remain null.
  Source noaa-swpc-rtsw: [Real-Time Solar Wind replacement operational JSON products](https://www.spaceweather.gov/products/solar-wind)
- documents-implementation: [docs/assumptions.html](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/docs/assumptions.html); text: (whole text).
  SHA-256: 8e64bbd65c7c4e294779f4ab040813679779e97600f3efc002f0c75ddeaebe50
  Excerpt: Current observation age expires after 900 s, independently of retrieval time.
- qualifies: [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/environment/streams.json); json-pointer: /now/uncertainty_reason.
  SHA-256: da51e01db2bdbb27d979613b517d41b38a01a0a35642c0ba5273d8661dbe95ea
  Excerpt: The operational JSON products do not supply a measurement uncertainty for each sample.
  Source noaa-swpc-rtsw: [Real-Time Solar Wind replacement operational JSON products](https://www.spaceweather.gov/products/solar-wind)

Related claim IDs: a11-noaa-upstream-context, a11-feeds-not-surface-calibration

## NOAA supplies upstream spacecraft context

Claim ID: a11-noaa-upstream-context

Human review status was not recorded.

In Now mode, NOAA solar-wind products describe upstream spacecraft observations near Earth–Sun L1. They are not propagated to the Moon and do not measure conditions at Eagle.

Evidence: observation; assessment: source-linked.
Applicability: model-capability; Stream capability and location, not a claim that a fresh measurement is currently available. Read live acquisition age and quality separately.
Interval: not specified to not specified; specified end is exclusive.
Modes: now.
Uncertainty: unknown; The operational products supply no per-sample measurement uncertainty or validated propagation uncertainty.

### Limitations

- Availability depends on provider response and retained sample quality.
- GSE vectors remain spacecraft observations; they are not a lunar surface vector map.

### Evidence records

- supports: [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/environment/streams.json); json-pointer: /now/location.
  SHA-256: da51e01db2bdbb27d979613b517d41b38a01a0a35642c0ba5273d8661dbe95ea
  Excerpt: Upstream spacecraft observations near Earth-Sun L1; not propagated to the Moon.
  Source noaa-swpc-rtsw: [Real-Time Solar Wind replacement operational JSON products](https://www.spaceweather.gov/products/solar-wind)
- qualifies: [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/environment/streams.json); json-pointer: /description.
  SHA-256: da51e01db2bdbb27d979613b517d41b38a01a0a35642c0ba5273d8661dbe95ea
  Excerpt: Observation context, not a measured or calibrated lunar surface state.
  Source noaa-swpc-rtsw: [Real-Time Solar Wind replacement operational JSON products](https://www.spaceweather.gov/products/solar-wind)

Related claim IDs: a11-noaa-quality-and-age, a11-feeds-not-surface-calibration, a11-argon-not-ambient-pressure, a11-temperature-accuracy-unknown
