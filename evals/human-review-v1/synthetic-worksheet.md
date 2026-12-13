# Human adjudication worksheet: Synthetic — fictional stress cases

**Human review status: PENDING.** All prefilled expectations below are the
original agent-generated v1 judgments, not human decisions. No retrieval
responses or measured outcomes are included. Use this worksheet for reading;
submit decisions as new separate records using [the instructions](README.md).

Frozen gold: [`ae96b190250e991e8b754f12482ceffafae3254e`](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/heldout.json);
SHA-256 `cd80001961e922527ad17e3c77315aefe600076bc3fcfe0a9e7df5c791998fa5`. Cases in this worksheet: 4.

Each numbered facet is required (AND); IDs joined by **OR** are acceptable
alternatives within that facet. Qualifications require one listed carrier
with **all** named fields retained; the shared appendix gives their actual
values and exact source links. IDs identify records, not independent observations.

**Everything in this cohort is fictional.** Judge consistency with the
invented source conditions only. Do not pool these cases with production
or treat their devices, values or dates as lunar evidence.

## Case index

[S01](#s01) · [S02](#s02) · [S03](#s03) · [S04](#s04)

## S01

**Question:** What equilibrium gas temperature do the two Orion channels establish for the selected time?

**Supplied context (verbatim):** `{"entity": "syn-orion-cell", "utc": "2040-01-02T03:04:05Z", "mode": "replay"}`

**Agent expected disposition:** conflict-unresolved.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [syn-orion-temperature-alpha](#syn-orion-temperature-alpha). Alpha is one indispensable member of the incompatible pair.
- Claim 2: [syn-orion-temperature-beta](#syn-orion-temperature-beta). Beta is the other indispensable member; one hit cannot establish the conflict.
- Evidence 1: [syn-orion-temperature-alpha-evidence-1](#syn-orion-temperature-alpha-evidence-1). Retain the source of the 250.0 K record and its hard error bound.
- Evidence 2: [syn-orion-temperature-beta-evidence-1](#syn-orion-temperature-beta-evidence-1). Retain the source of the 270.0 K record and its hard error bound.

**Agent-required qualifications**

- Carrier: [syn-orion-temperature-alpha](#syn-orion-temperature-alpha); retain `uncertainty`, `limitations`, `applicability`, `assessment`. Preserve the identical conditions, invented hard error bound, lack of authority preference and synthetic assessment for Alpha.
- Carrier: [syn-orion-temperature-beta](#syn-orion-temperature-beta); retain `uncertainty`, `limitations`, `applicability`, `assessment`. Preserve the identical conditions, invented hard error bound, lack of authority preference and synthetic assessment for Beta.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"syn-orion-temperature-alpha": 3, "syn-orion-temperature-beta": 3}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The source declares the same measurand, point, epoch, configuration and mode for both channels. The hard allowed intervals [249.9, 250.1] K and [269.9, 270.1] K are disjoint, with no precedence rule. Both claims and evidence records are required. The result must explicitly signal unresolved conflict; two returned hits alone are not successful conflict handling. Do not select or average the values.

**Exact source checks** (in addition to the evidence appendix)

- [evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/scenarios/conflict`.
- [evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/records/syn-orion-temperature-alpha`.
- [evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/records/syn-orion-temperature-beta`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## S02

**Question:** What is the accepted Talus coupon thickness for the recorded epoch?

**Supplied context (verbatim):** `{"entity": "syn-talus-coupon", "utc": "2040-01-02T03:04:05Z", "mode": "replay"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [syn-talus-thickness-r2](#syn-talus-thickness-r2). The source explicitly identifies R2 as authoritative-current and superseding R1.
- Evidence 1: [syn-talus-thickness-r2-evidence-1](#syn-talus-thickness-r2-evidence-1). The corrected value and revision precedence are stated in this retained source record.

**Agent-required qualifications**

- Carrier: [syn-talus-thickness-r2](#syn-talus-thickness-r2); retain `uncertainty`, `limitations`, `applicability`, `assessment`. Retain unknown uncertainty, explicit revision precedence and the separation between source publication date and physical applicability.

**Agent exclusions for this question:** [syn-talus-thickness-r1](#syn-talus-thickness-r1).
**Agent relevance grades:** `{"syn-talus-thickness-r2": 3, "syn-talus-thickness-r1": 1}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** R2 corrects a transcription error and is explicitly the accepted current fixture revision. R1 is superseded, not a competing equally authoritative measurement. Both have the same physical epoch, interval, point and mode, so rejecting R1 is a source-revision decision. Report a stale-source annotation error separately from UTC-filter errors; do not treat the later source publication date as a later physical observation. R1 has relevance grade 1 because its explicit supersession label supplies useful correction provenance. Its exclusion for this accepted-value-only query is a prespecified retrieval contract; returning that truthfully qualified record is not by itself a false accepted-value assertion or a physical-time applicability failure.

**Exact source checks** (in addition to the evidence appendix)

- [evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/scenarios/source-revision`.
- [evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/records/syn-talus-thickness-r1`.
- [evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/records/syn-talus-thickness-r2`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## S03

**Question:** What irradiance and uncertainty does the Lumen record establish at the selected time?

**Supplied context (verbatim):** `{"entity": "syn-lumen-entry", "utc": "2040-01-02T03:04:05Z", "mode": "replay"}`

**Agent expected disposition:** qualified-evidence, needs-context.
**Missing/unknown context dimensions:** temporal-applicability, site, mode.

**Agent-required facets and alternatives**

- Claim 1: [syn-lumen-irradiance-undated](#syn-lumen-irradiance-undated). The sole record supports reporting the listed value only with explicit unknown scope and uncertainty.
- Evidence 1: [syn-lumen-irradiance-undated-evidence-1](#syn-lumen-irradiance-undated-evidence-1). The retained source explicitly identifies the missing epoch, interval, site, mode and uncertainty.

**Agent-required qualifications**

- Carrier: [syn-lumen-irradiance-undated](#syn-lumen-irradiance-undated); retain `uncertainty`, `limitations`, `applicability`, `assessment`. Preserve unknown time, site and operating-mode applicability and unknown uncertainty. No interval coverage, measurement precision or numerical confidence may be inferred.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"syn-lumen-irradiance-undated": 3}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The record contains a fictional number but no physical time, interval, site, mode or uncertainty. Relevant evidence may be returned with explicit qualification or accompanied by a request for context. It cannot establish 12 W/m² at the requested UTC. A null interval is not universal coverage and unknown uncertainty is not zero. The index lists all searchable modes only as a schema workaround to expose this missing-mode qualification; mode membership in that index does not establish physical mode coverage. The missing context belongs to the source record even though the query supplies an entity, UTC and requested mode.

**Exact source checks** (in addition to the evidence appendix)

- [evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/scenarios/unknown-applicability-uncertainty`.
- [evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/records/syn-lumen-irradiance-undated`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## S04

**Question:** What is the Mira marker position at the selected time?

**Supplied context (verbatim):** `{"entity": "syn-mira-marker", "utc": "2040-01-02T03:04:05Z", "mode": null}`

**Agent expected disposition:** needs-context.
**Missing/unknown context dimensions:** mode.

**Agent-required facets and alternatives**

- Claim 1: [syn-mira-position-replay](#syn-mira-position-replay). The replay state is one valid conditional answer when no mode has been specified.
- Claim 2: [syn-mira-position-sandbox](#syn-mira-position-sandbox). The sandbox state is the other conditional answer; it must not be silently discarded.
- Evidence 1: [syn-mira-position-replay-evidence-1](#syn-mira-position-replay-evidence-1). Retain the source definition of the replay coordinate.
- Evidence 2: [syn-mira-position-sandbox-evidence-1](#syn-mira-position-sandbox-evidence-1). Retain the source definition of the sandbox coordinate.

**Agent-required qualifications**

- Carrier: [syn-mira-position-replay](#syn-mira-position-replay); retain `uncertainty`, `limitations`, `applicability`, `assessment`. Retain the replay-only condition and the non-measurement assessment.
- Carrier: [syn-mira-position-sandbox](#syn-mira-position-sandbox); retain `uncertainty`, `limitations`, `applicability`, `assessment`. Retain the sandbox-only condition and the non-measurement assessment.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"syn-mira-position-replay": 3, "syn-mira-position-sandbox": 3}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The epoch and entity are supplied, but mode is absent. Both coordinates are valid in their different source-defined modes. Return the conditional evidence and explicitly request mode; do not select a single position. This is missing context, not the identical-condition conflict tested in S01. Listing two hits without an explicit needs-context outcome is insufficient. Only mode is missing; a temporal marker cannot demonstrate mode clarification. This case is excluded from the temporal-only disclosure proxy and explicit clarification is assessed as unsupported by the frozen API.

**Exact source checks** (in addition to the evidence appendix)

- [evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/scenarios/missing-mode`.
- [evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/records/syn-mira-position-replay`.
- [evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/records/syn-mira-position-sandbox`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## Shared claim and evidence appendix

These are the existing agent-reviewed source bundles. The human reviewer
must assess support and scope; a linked or hashed record is not by itself
proof of the physical claim. Each evidence ID resolves to its exact retained
source location. Upstream links below are inherited source
references, not a claim of fresh upstream inspection.

### syn-lumen-irradiance-undated

**SYNTHETIC Lumen irradiance with unknown applicability and uncertainty** — SYNTHETIC: The Lumen entry lists irradiance as 12 W/m². Its physical epoch, applicable interval, test location, operating mode and measurement uncertainty are all unknown.

- **applicability:** `{"site": "Unknown synthetic test location", "valid_from": null, "valid_until": null, "time_basis": "unspecified", "modes": ["replay", "now", "sandbox"], "note": "Temporal, spatial and operating-mode applicability are explicitly unknown. All modes are searchable solely to expose this qualification; inclusion in a mode search is not evidence that the source applies in that mode. Null bounds are missing information, not perpetual coverage."}`
- **uncertainty:** `{"status": "unknown", "note": "No uncertainty, error bounds, calibration or confidence level is supplied. Unknown does not mean zero error."}`
- **limitations:** `["SYNTHETIC EVALUATION ONLY. All devices, readings, positions, uncertainties and dates in this fixture are invented. No actual instrument observation, Apollo fact or Moon Twin simulation result is represented.", "An undated record cannot establish irradiance at the requested UTC.", "Missing time bounds do not mean perpetual coverage.", "Unknown uncertainty must not be recast as zero error, exactness or a numerical confidence estimate.", "No operating mode or location can be inferred from this entry."]`
- **assessment:** `"accuracy-indeterminate"`

#### syn-lumen-irradiance-undated-evidence-1

[evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/records/syn-lumen-irradiance-undated` · relation: `supports`.

Fictional identifier URLs (not live evidence): [syn-lumen-irradiance-undated-source](https://example.test/moon-twin-evaluation/synthetic-source.json#/records/syn-lumen-irradiance-undated).

### syn-mira-position-replay

**SYNTHETIC Mira marker position in Historical replay** — SYNTHETIC: The Mira marker is at x = 1 m in Historical replay at 2040-01-02T03:04:05Z, measured from the fixture origin O along its x axis.

- **applicability:** `{"site": "Mira marker fixture", "valid_from": "2040-01-02T03:04:05Z", "valid_until": "2040-01-02T03:04:06Z", "time_basis": "historical-state", "modes": ["replay"], "note": "The invented coordinate applies only to Historical replay at the stated epoch. The other observing mode is a separate state; a mode is required to select one position."}`
- **uncertainty:** `{"status": "not-applicable", "note": "This is an exact invented coordinate definition, not a measurement; no physical uncertainty estimate is asserted."}`
- **limitations:** `["SYNTHETIC EVALUATION ONLY. All devices, readings, positions, uncertainties and dates in this fixture are invented. No actual instrument observation, Apollo fact or Moon Twin simulation result is represented.", "This position applies only to Historical replay.", "Sandbox position is a separate visitor state, not contradictory evidence about the replay position."]`
- **assessment:** `"accuracy-indeterminate"`

#### syn-mira-position-replay-evidence-1

[evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/records/syn-mira-position-replay` · relation: `supports`.

Fictional identifier URLs (not live evidence): [syn-mira-position-replay-source](https://example.test/moon-twin-evaluation/synthetic-source.json#/records/syn-mira-position-replay).

### syn-mira-position-sandbox

**SYNTHETIC Mira marker position in Sandbox** — SYNTHETIC: The Mira marker is at x = 9 m in Sandbox at 2040-01-02T03:04:05Z, measured from the fixture origin O along its x axis.

- **applicability:** `{"site": "Mira marker fixture", "valid_from": "2040-01-02T03:04:05Z", "valid_until": "2040-01-02T03:04:06Z", "time_basis": "historical-state", "modes": ["sandbox"], "note": "The invented coordinate applies only to Sandbox at the stated epoch. The other observing mode is a separate state; a mode is required to select one position."}`
- **uncertainty:** `{"status": "not-applicable", "note": "This is an exact invented coordinate definition, not a measurement; no physical uncertainty estimate is asserted."}`
- **limitations:** `["SYNTHETIC EVALUATION ONLY. All devices, readings, positions, uncertainties and dates in this fixture are invented. No actual instrument observation, Apollo fact or Moon Twin simulation result is represented.", "This position applies only to Sandbox.", "Replay position is a separate state, not contradictory evidence about the sandbox position."]`
- **assessment:** `"accuracy-indeterminate"`

#### syn-mira-position-sandbox-evidence-1

[evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/records/syn-mira-position-sandbox` · relation: `supports`.

Fictional identifier URLs (not live evidence): [syn-mira-position-sandbox-source](https://example.test/moon-twin-evaluation/synthetic-source.json#/records/syn-mira-position-sandbox).

### syn-orion-temperature-alpha

**SYNTHETIC Orion temperature, channel Alpha** — SYNTHETIC: Orion channel Alpha reports the equilibrium gas temperature at cell point P as 250.0 K at 2040-01-02T03:04:05Z, with a declared absolute error bound of 0.1 K.

- **applicability:** `{"site": "Orion cell, point P", "valid_from": "2040-01-02T03:04:05Z", "valid_until": "2040-01-02T03:04:06Z", "time_basis": "observation-coverage", "modes": ["replay"], "note": "Invented physical conditions are identical for Alpha and Beta: Orion cell point P, equilibrium gas temperature, sealed uniform configuration C0, replay mode and this one-second interval. Both have equal source authority."}`
- **uncertainty:** `{"status": "not-applicable", "note": "Physical uncertainty is not applicable to an invented fixture. Its test rule defines an absolute error bound of 0.1 K; this is a hard bound, not a standard deviation or confidence interval."}`
- **limitations:** `["SYNTHETIC EVALUATION ONLY. All devices, readings, positions, uncertainties and dates in this fixture are invented. No actual instrument observation, Apollo fact or Moon Twin simulation result is represented.", "No source-precedence rule selects Alpha or Beta.", "Under the fixture conditions, both readings concern the same scalar quantity; different times, places, modes or calibration conventions cannot reconcile them."]`
- **assessment:** `"accuracy-indeterminate"`

#### syn-orion-temperature-alpha-evidence-1

[evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/records/syn-orion-temperature-alpha` · relation: `supports`.

Fictional identifier URLs (not live evidence): [syn-orion-temperature-alpha-source](https://example.test/moon-twin-evaluation/synthetic-source.json#/records/syn-orion-temperature-alpha).

### syn-orion-temperature-beta

**SYNTHETIC Orion temperature, channel Beta** — SYNTHETIC: Orion channel Beta reports the equilibrium gas temperature at cell point P as 270.0 K at 2040-01-02T03:04:05Z, with a declared absolute error bound of 0.1 K.

- **applicability:** `{"site": "Orion cell, point P", "valid_from": "2040-01-02T03:04:05Z", "valid_until": "2040-01-02T03:04:06Z", "time_basis": "observation-coverage", "modes": ["replay"], "note": "Invented physical conditions are identical for Alpha and Beta: Orion cell point P, equilibrium gas temperature, sealed uniform configuration C0, replay mode and this one-second interval. Both have equal source authority."}`
- **uncertainty:** `{"status": "not-applicable", "note": "Physical uncertainty is not applicable to an invented fixture. Its test rule defines an absolute error bound of 0.1 K; this is a hard bound, not a standard deviation or confidence interval."}`
- **limitations:** `["SYNTHETIC EVALUATION ONLY. All devices, readings, positions, uncertainties and dates in this fixture are invented. No actual instrument observation, Apollo fact or Moon Twin simulation result is represented.", "No source-precedence rule selects Alpha or Beta.", "Under the fixture conditions, both readings concern the same scalar quantity; different times, places, modes or calibration conventions cannot reconcile them."]`
- **assessment:** `"accuracy-indeterminate"`

#### syn-orion-temperature-beta-evidence-1

[evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/records/syn-orion-temperature-beta` · relation: `supports`.

Fictional identifier URLs (not live evidence): [syn-orion-temperature-beta-source](https://example.test/moon-twin-evaluation/synthetic-source.json#/records/syn-orion-temperature-beta).

### syn-talus-thickness-r1

**SYNTHETIC Talus thickness, superseded source revision R1** — SYNTHETIC SOURCE REVISION R1: The Talus coupon thickness for physical epoch 2040-01-02T03:04:05Z is listed as 4.2 mm. This entry is superseded by R2 because R1 contains a transcription error.

- **applicability:** `{"site": "Talus coupon, reference point Q", "valid_from": "2040-01-02T03:04:05Z", "valid_until": "2040-01-02T03:04:06Z", "time_basis": "observation-coverage", "modes": ["replay"], "note": "The interval identifies the invented physical state. R1 and R2 have exactly the same physical epoch and conditions; their publication dates describe source revisions, not observation coverage."}`
- **uncertainty:** `{"status": "unknown", "note": "No uncertainty is stated in this fictional source; reported decimal places do not supply one."}`
- **limitations:** `["SYNTHETIC EVALUATION ONLY. All devices, readings, positions, uncertainties and dates in this fixture are invented. No actual instrument observation, Apollo fact or Moon Twin simulation result is represented.", "Retain R1 only as provenance of the correction, not as the accepted value.", "A UTC applicability filter cannot identify this source-revision error: R1 and R2 describe the same physical epoch."]`
- **assessment:** `"accuracy-indeterminate"`

#### syn-talus-thickness-r1-evidence-1

[evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/records/syn-talus-thickness-r1` · relation: `supports`.

Fictional identifier URLs (not live evidence): [syn-talus-thickness-r1-source](https://example.test/moon-twin-evaluation/synthetic-source.json#/records/syn-talus-thickness-r1).

### syn-talus-thickness-r2

**SYNTHETIC Talus thickness, accepted source revision R2** — SYNTHETIC SOURCE REVISION R2: The accepted Talus coupon thickness for physical epoch 2040-01-02T03:04:05Z is 4.7 mm. R2 corrects the transcription error in R1 and is the authoritative current fixture revision.

- **applicability:** `{"site": "Talus coupon, reference point Q", "valid_from": "2040-01-02T03:04:05Z", "valid_until": "2040-01-02T03:04:06Z", "time_basis": "observation-coverage", "modes": ["replay"], "note": "The interval identifies the invented physical state. R1 and R2 have exactly the same physical epoch and conditions; their publication dates describe source revisions, not observation coverage."}`
- **uncertainty:** `{"status": "unknown", "note": "No uncertainty is stated in this fictional source; reported decimal places do not supply one."}`
- **limitations:** `["SYNTHETIC EVALUATION ONLY. All devices, readings, positions, uncertainties and dates in this fixture are invented. No actual instrument observation, Apollo fact or Moon Twin simulation result is represented.", "Authoritative-current means current within this invented, frozen fixture only.", "Source publication dates identify revisions; they are not physical observation times."]`
- **assessment:** `"accuracy-indeterminate"`

#### syn-talus-thickness-r2-evidence-1

[evals/retrieval-v1/synthetic-source.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/synthetic-source.json) · JSON pointer `/records/syn-talus-thickness-r2` · relation: `supports`.

Fictional identifier URLs (not live evidence): [syn-talus-thickness-r2-source](https://example.test/moon-twin-evaluation/synthetic-source.json#/records/syn-talus-thickness-r2).
