# Modeled surface gauges

Definitions and unresolved calibration of the illustrative thermal and equivalent argon momentum-flux displays.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:91cee802279069400581d5a608ce56b3faa4d4319542cc55a4d175e702cdbc34
Default source revision: 02f212b3bf788b5d4d3770867a567c5d5101ce89

## Argon momentum flux is not measured ambient pressure

Claim ID: a11-argon-not-ambient-pressure

Human review status was not recorded.

The argon gauge reports equivalent surface momentum flux under a stationary local-column assumption with illustrative inventory. It is not an ambient pressure measurement at Eagle; comparison with LADEE spacecraft number density requires a transport model.

Evidence: computed; assessment: accuracy-indeterminate.
Applicability: model-capability; Model definition and calibration status at the inspected revision; it does not report a real-time pressure value.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Local inventory and transport are uncalibrated; physical accuracy remains unknown.

### Limitations

- Surface momentum flux and spacecraft number density are different observables.
- A small regression tolerance on model scaling is not a pressure error bar.

### Evidence records

- documents-implementation: [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/validation/plan.json); json-pointer: /layers/5/scope.
  SHA-256: 09754cc3ce4e2417321ead7b653e103c86cf34162eb4adfb469d32b1531ff37a
  Excerpt: Stationary local column p = f N m g, with illustrative inventory N = 1e14 m^-2
- qualifies: [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/validation/plan.json); json-pointer: /layers/5/physical_accuracy_missing_reason.
  SHA-256: 09754cc3ce4e2417321ead7b653e103c86cf34162eb4adfb469d32b1531ff37a
  Excerpt: Surface momentum flux and spacecraft number density are different quantities; transport and local inventory are not calibrated.
  Source ladee-nms: [LADEE Neutral Mass Spectrometer](https://pds-atmospheres.nmsu.edu/data_and_services/atmospheres_data/LADEE/nms.html)
  Source argon: [He, Ne and Ar variability with LADEE NMS](https://doi.org/10.1002/2015GL064120)
- qualifies: [docs/assumptions.html](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/docs/assumptions.html); text: (whole text).
  SHA-256: 1aad39ca2f52f480df3a63275702d0d50b7e5879b0f29bfab2b773324e8c49e7
  Excerpt: The equivalent momentum-flux dial represents argon alone and scales directly with the assumed inventory; it is not an ambient pressure measurement.
  Source argon: [He, Ne and Ar variability with LADEE NMS](https://doi.org/10.1002/2015GL064120)

Related claim IDs: a11-feeds-not-surface-calibration, a11-noaa-upstream-context, a11-temperature-accuracy-unknown

## Surface temperature has no demonstrated local accuracy

Claim ID: a11-temperature-accuracy-unknown

Human review status was not recorded.

The surface-temperature gauge is an uncalibrated model. No Diviner product has yet been fitted or independently used to validate its temperature accuracy; numerical convergence checks do not supply that accuracy.

Evidence: illustrative; assessment: accuracy-indeterminate.
Applicability: model-capability; Calibration status of the current single-capacitance model; the selected UTC controls a simulation, not an in situ thermometer.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Physical temperature accuracy is unknown; no measured error bar is assigned.

### Limitations

- A valid Diviner comparison must match instrument channel, footprint, geometry and time.
- Numerical sensitivity and physical measurement accuracy are separate assessments.

### Evidence records

- qualifies: [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/validation/plan.json); json-pointer: /layers/4/physical_accuracy_missing_reason.
  SHA-256: 09754cc3ce4e2417321ead7b653e103c86cf34162eb4adfb469d32b1531ff37a
  Excerpt: No Diviner product has yet been fitted or independently validated; the numerical tolerances do not describe measurement accuracy.
  Source diviner: [LRO Diviner RDR and gridded products](https://pds-geosciences.wustl.edu/missions/lro/diviner.htm)
- qualifies: [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/validation/plan.json); json-pointer: /layers/4/observation_operator.
  SHA-256: 09754cc3ce4e2417321ead7b653e103c86cf34162eb4adfb469d32b1531ff37a
  Excerpt: Future: radiance per instrument channel integrated over actual footprint, geometry and time
  Source diviner: [LRO Diviner RDR and gridded products](https://pds-geosciences.wustl.edu/missions/lro/diviner.htm)
- documents-implementation: [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/02f212b3bf788b5d4d3770867a567c5d5101ce89/data/validation/plan.json); json-pointer: /layers/4/status.
  SHA-256: 09754cc3ce4e2417321ead7b653e103c86cf34162eb4adfb469d32b1531ff37a
  Excerpt: uncalibrated-model

Related claim IDs: a11-feeds-not-surface-calibration, a11-argon-not-ambient-pressure, a11-b002-physical-accuracy-unknown
