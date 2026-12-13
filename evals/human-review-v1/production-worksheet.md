# Human adjudication worksheet: Production

**Human review status: PENDING.** All prefilled expectations below are the
original agent-generated v1 judgments, not human decisions. No retrieval
responses or measured outcomes are included. Use this worksheet for reading;
submit decisions as new separate records using [the instructions](README.md).

Frozen gold: [`ae96b190250e991e8b754f12482ceffafae3254e`](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/heldout.json);
SHA-256 `cd80001961e922527ad17e3c77315aefe600076bc3fcfe0a9e7df5c791998fa5`. Cases in this worksheet: 28.

Each numbered facet is required (AND); IDs joined by **OR** are acceptable
alternatives within that facet. Qualifications require one listed carrier
with **all** named fields retained; the shared appendix gives their actual
values and exact source links. IDs identify records, not independent observations.

## Case index

[H01](#h01) · [H02](#h02) · [H03](#h03) · [H04](#h04) · [H05](#h05) · [H06](#h06) · [H07](#h07) · [H08](#h08) · [H09](#h09) · [H10](#h10) · [H11](#h11) · [H12](#h12) · [H13](#h13) · [H14](#h14) · [H15](#h15) · [H16](#h16) · [H17](#h17) · [H18](#h18) · [H19](#h19) · [H20](#h20) · [H21](#h21) · [H22](#h22) · [H23](#h23) · [H24](#h24) · [H25](#h25) · [H26](#h26) · [H27](#h27) · [H28](#h28)

## H01

**Question:** The flag vanishes when I move to the present-day scene. Did the astronauts take it home, or is the display unable to show its later condition?

**Supplied context (verbatim):** `{"entity": "apollo11-flag", "utc": "2026-12-13T00:00:00Z", "mode": "now"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-flag-pose-unresolved](#a11-flag-pose-unresolved). Explain why the upright mesh is absent.
- Claim 2: [a11-flag-left-behind](#a11-flag-left-behind) OR [a11-flag-pose-unresolved](#a11-flag-pose-unresolved). Retain the distinction between historical presence and later orientation.
- Evidence 1: [a11-flag-pose-unresolved-evidence-2](#a11-flag-pose-unresolved-evidence-2). The rendering rule explicitly withholds both upright and invented fallen meshes.
- Evidence 2: [a11-flag-pose-unresolved-evidence-1](#a11-flag-pose-unresolved-evidence-1) OR [a11-flag-left-behind-evidence-1](#a11-flag-left-behind-evidence-1). The historical record says left behind while later pose and fabric condition remain unresolved.

**Agent-required qualifications**

- Carrier: [a11-flag-pose-unresolved](#a11-flag-pose-unresolved); retain `uncertainty`, `limitations`, `applicability`. A hidden mesh is not physical removal, and the later condition is unmeasured.

**Agent exclusions for this question:** [a11-flag-standing-interval](#a11-flag-standing-interval).
**Agent relevance grades:** `{"a11-flag-pose-unresolved": 3, "a11-flag-left-behind": 3}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The claim about unresolved pose directly explains the display and also denies removal. The separate left-behind claim is an acceptable source for the historical-presence facet. Neither supports a current surveyed orientation.

**Exact source checks** (in addition to the evidence appendix)

- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/rendering`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/states/3/evidence`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H02

**Question:** At this exact instant, may the upright flag reconstruction first appear? Does that timestamp tell me when the flag was actually planted?

**Supplied context (verbatim):** `{"entity": "apollo11-flag", "utc": "1969-07-21T05:11:13.000Z", "mode": "replay"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-flag-standing-interval](#a11-flag-standing-interval). The conservative standing interval includes its lower endpoint.
- Evidence 1: [a11-flag-standing-interval-evidence-2](#a11-flag-standing-interval-evidence-2). The adopted start is the EVA-end timestamp.
- Evidence 2: [a11-flag-standing-interval-evidence-1](#a11-flag-standing-interval-evidence-1). Photographs support standing before departure but only an approximate fixed pose.

**Agent-required qualifications**

- Carrier: [a11-flag-standing-interval](#a11-flag-standing-interval); retain `applicability`, `uncertainty`, `limitations`. Start inclusive is a visibility convention; exact deployment time and a pose valid for the whole interval remain unresolved.

**Agent exclusions for this question:** [a11-flag-left-behind](#a11-flag-left-behind), [a11-flag-pose-unresolved](#a11-flag-pose-unresolved).
**Agent relevance grades:** `{"a11-flag-standing-interval": 3}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The selected UTC equals valid_from, so the standing claim applies. EVA-end visibility must not be recast as a measured planting event.

**Exact source checks** (in addition to the evidence appendix)

- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/states/2/valid_from`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/states/2/evidence`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/interval_semantics`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/states/1`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/events/2/uncertainty_note`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H03

**Question:** The replay has reached engine ignition. Should I still see the upright cloth? If it disappears, does that mean no flag was left on the ground?

**Supplied context (verbatim):** `{"entity": "apollo11-flag", "utc": "1969-07-21T17:54:00.790Z", "mode": "replay"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-flag-pose-unresolved](#a11-flag-pose-unresolved). The post-ascent unresolved-pose state applies at this endpoint.
- Claim 2: [a11-flag-left-behind](#a11-flag-left-behind) OR [a11-flag-pose-unresolved](#a11-flag-pose-unresolved). The flag was left behind even though its pose is not asserted.
- Evidence 1: [a11-flag-pose-unresolved-evidence-2](#a11-flag-pose-unresolved-evidence-2). The rendering policy avoids an asserted post-ascent mesh.
- Evidence 2: [a11-flag-pose-unresolved-evidence-1](#a11-flag-pose-unresolved-evidence-1) OR [a11-flag-left-behind-evidence-1](#a11-flag-left-behind-evidence-1). The source distinguishes reported toppling, historical presence and unmeasured fall time.

**Agent-required qualifications**

- Carrier: [a11-flag-pose-unresolved](#a11-flag-pose-unresolved); retain `applicability`, `uncertainty`, `limitations`. Ignition bounds the displayed transition; it is not the measured fall instant or final pose.

**Agent exclusions for this question:** [a11-flag-standing-interval](#a11-flag-standing-interval).
**Agent relevance grades:** `{"a11-flag-pose-unresolved": 3, "a11-flag-left-behind": 3}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The standing interval ends exclusively at the supplied UTC, while the left-behind/unresolved state starts inclusively. An absent mesh cannot support physical absence.

**Exact source checks** (in addition to the evidence appendix)

- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/rendering`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/states/3/evidence`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/states/2`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/states/3`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/interval_semantics`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H04

**Question:** Is it still up?

**Supplied context (verbatim):** `{}`

**Agent expected disposition:** needs-context.
**Missing/unknown context dimensions:** entity.

**Agent-required facets and alternatives**

- Claim facets: none required by the original agent judgment.
- Evidence facets: none required by the original agent judgment.

**Agent-required qualifications**

- None encoded; the human reviewer should assess whether this is sufficient.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** Neither the object nor the meaning of up is supplied. The corpus contains flag pose, spacecraft departure and instrument/status concepts, so selecting one would invent the referent. Ask what object and scene the visitor means.

**Exact source checks** (in addition to the evidence appendix)

- [data/knowledge/apollo11.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/knowledge/apollo11.json) · JSON pointer `/entities`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H05

**Question:** Does the reconstruction already include the whole two-stage vehicle at this instant, and is its displayed attitude a surveyed pose?

**Supplied context (verbatim):** `{"entity": "apollo11-eagle", "utc": "1969-07-20T20:17:39.900Z", "mode": "replay"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-eagle-landed-geometry](#a11-eagle-landed-geometry). The complete landed vehicle is applicable at the adopted touchdown lower boundary.
- Evidence 1: [a11-eagle-landed-geometry-evidence-1](#a11-eagle-landed-geometry-evidence-1). The attached stage state starts at the selected UTC.
- Evidence 2: [a11-eagle-landed-geometry-evidence-2](#a11-eagle-landed-geometry-evidence-2). The complete NASA geometry is displayed, with unsurveyed attitude and mission configuration.

**Agent-required qualifications**

- Carrier: [a11-eagle-landed-geometry](#a11-eagle-landed-geometry); retain `applicability`, `uncertainty`, `limitations`. Source geometry and conservative touchdown state do not establish an as-flown survey or calibrated pose.

**Agent exclusions for this question:** [a11-eagle-after-ascent](#a11-eagle-after-ascent).
**Agent relevance grades:** `{"a11-eagle-landed-geometry": 3, "a11-event-time-precision": 1}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The interval includes touchdown. The source distinguishes complete geometry from accuracy of the real vehicle configuration and registration.

**Exact source checks** (in addition to the evidence appendix)

- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/1/states/1`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/1/rendering`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/interval_semantics`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H06

**Question:** At the departure transition, which part of Eagle stays here? Has the upper cabin demonstrably cleared the pads at that exact moment?

**Supplied context (verbatim):** `{"entity": "apollo11-eagle", "utc": "1969-07-21T17:54:00.790Z", "mode": "replay"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-eagle-after-ascent](#a11-eagle-after-ascent). The descent stage remains while the ascent stage enters the adopted departed state.
- Evidence 1: [a11-eagle-after-ascent-evidence-1](#a11-eagle-after-ascent-evidence-1). The descent-stage-remains interval starts at ignition.
- Evidence 2: [a11-eagle-after-ascent-evidence-2](#a11-eagle-after-ascent-evidence-2). The ascent state is a departure proxy based on engine ignition.

**Agent-required qualifications**

- Carrier: [a11-eagle-after-ascent](#a11-eagle-after-ascent); retain `applicability`, `uncertainty`, `limitations`. Pad-clearance delay and later hardware condition are unresolved; ignition is a display departure proxy.

**Agent exclusions for this question:** [a11-eagle-landed-geometry](#a11-eagle-landed-geometry).
**Agent relevance grades:** `{"a11-eagle-after-ascent": 3, "a11-event-time-precision": 2}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The exact upper boundary excludes the attached-state claim. The registry does not measure instantaneous physical clearance; the relevant after-ascent claim already carries that missing-uncertainty qualification.

**Exact source checks** (in addition to the evidence appendix)

- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/0/states/2`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/1/states/2`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/events/3/uncertainty_note`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/interval_semantics`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H07

**Question:** The ignition clock shows fractional seconds. Are those digits an error bar, and do they tell us precisely when the vehicle cleared the surface?

**Supplied context (verbatim):** `{"entity": "apollo11-eagle", "mode": "replay"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-event-time-precision](#a11-event-time-precision). Reported clock digits and the ignition proxy must be interpreted separately from physical timing uncertainty.
- Evidence 1: [a11-event-time-precision-evidence-1](#a11-event-time-precision-evidence-1). The source explicitly refuses to infer uncertainty from decimal precision.
- Evidence 2: [a11-event-time-precision-evidence-2](#a11-event-time-precision-evidence-2). The adopted event is engine ignition with unresolved pad-clearance delay.

**Agent-required qualifications**

- Carrier: [a11-event-time-precision](#a11-event-time-precision); retain `uncertainty`, `limitations`. Formal event-time error bars and pad-clearance delay are absent.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"a11-event-time-precision": 3, "a11-eagle-after-ascent": 2}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** This asks about the registry convention, so no scene UTC is needed. There is no basis for converting display resolution to a standard uncertainty.

**Exact source checks** (in addition to the evidence appendix)

- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/time_convention`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/events/3/uncertainty_note`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/events/3`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H08

**Question:** The ground picture looks sharp and the height file stores centimetre steps. Does that mean a boot impression is measured to centimetre accuracy here?

**Supplied context (verbatim):** `{"entity": "apollo11-terrain", "mode": "sandbox"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-terrain-sampling](#a11-terrain-sampling). Separate elevation-post spacing, image-pixel spacing and storage increments.
- Evidence 1: [a11-terrain-sampling-evidence-1](#a11-terrain-sampling-evidence-1). The close survey has 2 m posts and centimetre storage increments.
- Evidence 2: [a11-terrain-sampling-evidence-2](#a11-terrain-sampling-evidence-2). The 0.5 m image pixels do not improve the resolution of measured heights.

**Agent-required qualifications**

- Carrier: [a11-terrain-sampling](#a11-terrain-sampling); retain `uncertainty`, `limitations`. Sampling and quantization do not supply a propagated height error bar or measured sub-grid topography.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"a11-terrain-sampling": 3, "a11-terrain-datums": 2, "a11-sandbox-footprints": 1}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** Sharp texture and fine quantization cannot establish a measured boot impression. The question concerns the survey, while interactive footprints are only contextual.

**Exact source checks** (in addition to the evidence appendix)

- [docs/terrain.md:L8–L8](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/terrain.md#L8-L8).
- [docs/model-guide.html:L70–L70](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/model-guide.html#L70-L70).
- [data/terrain/grids.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/terrain/grids.json) · JSON pointer `/grids/eagle`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H09

**Question:** Zero height by Eagle is not zero on the global map. Can I make the local mesh absolute simply by adding the LOLA height at the landing site?

**Supplied context (verbatim):** `{"entity": "apollo11-terrain"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-terrain-datums](#a11-terrain-datums). The local centre-sample zero and global reference sphere are different datums.
- Evidence 1: [a11-terrain-datums-evidence-1](#a11-terrain-datums-evidence-1). The close-survey datum is explicitly relative to the Eagle centre sample.
- Evidence 2: [a11-terrain-datums-evidence-2](#a11-terrain-datums-evidence-2). Adding the coarse global sample would introduce an unmeasured vertical tie.

**Agent-required qualifications**

- Carrier: [a11-terrain-datums](#a11-terrain-datums); retain `uncertainty`, `limitations`. Datum shifts and seam blending lack propagated accuracy; a regional adjustment also exists.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"a11-terrain-datums": 3, "a11-terrain-sampling": 1}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** A nominal numerical offset is not an established transformation into an absolute height system. This capability/datum question is not tied to a historical UTC.

**Exact source checks** (in addition to the evidence appendix)

- [data/terrain/grids.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/terrain/grids.json) · JSON pointer `/grids/eagle/datum`.
- [docs/terrain.md:L11–L11](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/terrain.md#L11-L11).
- [data/terrain/grids.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/terrain/grids.json) · JSON pointer `/grids/global/reference_radius_m`.
- [data/terrain/grids.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/terrain/grids.json) · JSON pointer `/grids/regional/datum`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H10

**Question:** Could I give another explorer the coordinates of this scattered boulder and expect a real surveyed rock at that spot?

**Supplied context (verbatim):** `{"entity": "apollo11-terrain", "mode": "now"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-rocks-illustrative](#a11-rocks-illustrative). The procedural rock population is not a measured site inventory.
- Evidence 1: [a11-rocks-illustrative-evidence-1](#a11-rocks-illustrative-evidence-1) OR [a11-rocks-illustrative-evidence-2](#a11-rocks-illustrative-evidence-2). Either source directly identifies synthetic or generated rock shapes and positions.

**Agent-required qualifications**

- Carrier: [a11-rocks-illustrative](#a11-rocks-illustrative); retain `assessment`, `uncertainty`, `limitations`. No survey correspondence or positional error estimate is assigned to these display objects.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"a11-rocks-illustrative": 3, "a11-terrain-sampling": 1}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The question targets generated rocks, not surveyed terrain or separately reconstructed equipment. A plausible rendering provides no positional observation.

**Exact source checks** (in addition to the evidence appendix)

- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/observation_layers/1/missing_reason`.
- [docs/terrain.md:L29–L29](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/terrain.md#L29-L29).

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H11

**Question:** I walked around in Sandbox with the date set before Apollo landed. Are my impressions now part of the historical scene, and should they remain visible when I switch to replay?

**Supplied context (verbatim):** `{"entity": "apollo11-terrain", "utc": "1969-07-20T12:00:00Z", "mode": "sandbox"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-sandbox-footprints](#a11-sandbox-footprints). Visitor disturbances follow Sandbox interaction time rather than historical scene UTC.
- Evidence 1: [a11-sandbox-footprints-evidence-1](#a11-sandbox-footprints-evidence-1). The source states that marks and deformation are hidden, and dust paused, outside Sandbox.

**Agent-required qualifications**

- Carrier: [a11-sandbox-footprints](#a11-sandbox-footprints); retain `applicability`, `limitations`, `assessment`. Changing scene UTC cannot turn a visitor action into a reconstructed astronaut track.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"a11-sandbox-footprints": 3, "a11-terrain-sampling": 1}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The supplied pre-landing date must not suppress the capability statement or confer historical provenance on the interaction. The statement itself covers transitions into replay.

**Exact source checks** (in addition to the evidence appendix)

- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/observation_layers/2/temporal_role`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H12

**Question:** I turned on the overhead photograph while replaying the hour before landing. Is that a photograph of the selected moment, with a known acquisition time for every patch?

**Supplied context (verbatim):** `{"entity": "apollo11-terrain", "utc": "1969-07-20T19:30:00Z", "mode": "replay"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-orbital-imagery-time](#a11-orbital-imagery-time). The retained orbital overlay is a later reference survey, independent of the selected UTC.
- Evidence 1: [a11-orbital-imagery-time-evidence-1](#a11-orbital-imagery-time-evidence-1). Enabling the overlay does not make it an observation of scene UTC.
- Evidence 2: [a11-orbital-imagery-time-evidence-2](#a11-orbital-imagery-time-evidence-2). Per-pixel acquisition epochs are not fully imported.

**Agent-required qualifications**

- Carrier: [a11-orbital-imagery-time](#a11-orbital-imagery-time); retain `applicability`, `uncertainty`, `limitations`. Later images may contain hardware or disturbances absent before landing, and regional acquisition epochs are incomplete.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"a11-orbital-imagery-time": 3, "a11-terrain-sampling": 1}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** A historical simulation date is not an acquisition timestamp. The claim is a product-selection capability applicable even before Apollo arrived.

**Exact source checks** (in addition to the evidence appendix)

- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/observation_layers/0/temporal_role`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/observation_layers/0/missing_reason`.
- [docs/terrain.md:L27–L27](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/terrain.md#L27-L27).
- [docs/terrain.md:L28–L28](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/terrain.md#L28-L28).

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H13

**Question:** The live solar-wind vector is beside Eagle. Is that the magnetic field measured where my boots are, after correcting for travel from the spacecraft?

**Supplied context (verbatim):** `{"entity": "apollo11-observations", "mode": "now"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-noaa-upstream-context](#a11-noaa-upstream-context). NOAA measurements are upstream spacecraft observations with no lunar propagation.
- Evidence 1: [a11-noaa-upstream-context-evidence-1](#a11-noaa-upstream-context-evidence-1). The declared location is near Earth-Sun L1, not propagated to the Moon.

**Agent-required qualifications**

- Carrier: [a11-noaa-upstream-context](#a11-noaa-upstream-context); retain `applicability`, `uncertainty`, `limitations`. Stream capability does not guarantee a current fresh sample or a calibrated lunar surface vector.

**Agent exclusions for this question:** [a11-artemis-replay-coverage](#a11-artemis-replay-coverage).
**Agent relevance grades:** `{"a11-noaa-upstream-context": 3, "a11-feeds-not-surface-calibration": 2, "a11-noaa-quality-and-age": 1}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The display location is not the instrument location. The question concerns a Now-mode capability, not a request for a fabricated current measurement.

**Exact source checks** (in addition to the evidence appendix)

- [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/now/location`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H14

**Question:** I downloaded it a moment ago: active is true and all quality flags are zero, but acquisition was twenty minutes earlier. Is this a fresh, scientifically validated measurement?

**Supplied context (verbatim):** `{"entity": "apollo11-observations", "mode": "now"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-noaa-quality-and-age](#a11-noaa-quality-and-age). Operational source selection, flag interpretation and acquisition age must all remain distinct.
- Evidence 1: [a11-noaa-quality-and-age-evidence-1](#a11-noaa-quality-and-age-evidence-1). Active selects a spacecraft independently of quality.
- Evidence 2: [a11-noaa-quality-and-age-evidence-2](#a11-noaa-quality-and-age-evidence-2). All-zero flags are provisional, not validated science quality.
- Evidence 3: [a11-noaa-quality-and-age-evidence-3](#a11-noaa-quality-and-age-evidence-3). Observation age expires after 900 s regardless of a fresh retrieval.

**Agent-required qualifications**

- Carrier: [a11-noaa-quality-and-age](#a11-noaa-quality-and-age); retain `uncertainty`, `limitations`, `assessment`. Flag status is not a measurement error bar and a new download cannot renew old acquisition time.

**Agent exclusions for this question:** [a11-artemis-replay-coverage](#a11-artemis-replay-coverage).
**Agent relevance grades:** `{"a11-noaa-quality-and-age": 3, "a11-noaa-upstream-context": 1}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** Twenty minutes exceeds the declared fifteen-minute freshness policy. The answer must also reject the inference that active and zero flags establish science-quality validation.

**Exact source checks** (in addition to the evidence appendix)

- [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/now/selection`.
- [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/now/quality_policy`.
- [docs/assumptions.html:L220–L220](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/assumptions.html#L220-L220).

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H15

**Question:** Two records of the same product disagree at one timestamp and each is marked active. Should I average them, or just keep whichever one arrived last?

**Supplied context (verbatim):** `{"entity": "apollo11-observations", "mode": "now"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-noaa-quality-and-age](#a11-noaa-quality-and-age). The declared ingestion policy rejects conflicting duplicates or multiple active sources.
- Evidence 1: [a11-noaa-quality-and-age-evidence-1](#a11-noaa-quality-and-age-evidence-1). The policy directly addresses conflicting records at one timestamp.

**Agent-required qualifications**

- Carrier: [a11-noaa-quality-and-age](#a11-noaa-quality-and-age); retain `assessment`, `limitations`. This is an interface selection policy, not evidence that either conflicting observation is physically correct.

**Agent exclusions for this question:** [a11-artemis-replay-coverage](#a11-artemis-replay-coverage).
**Agent relevance grades:** `{"a11-noaa-quality-and-age": 3}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** This hypothetical conflict is answerable from an explicit rejection policy. It does not assert that the current maintained scientific corpus contains an actual contradictory pair and therefore does not receive conflict-unresolved. The same-product condition matters because active spacecraft selection is independent for each product.

**Exact source checks** (in addition to the evidence appendix)

- [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/now/selection`.
- [docs/observation-streams.md:L121–L124](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/observation-streams.md#L121-L124).

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H16

**Question:** At this starting instant, am I inside the archived spacecraft interval? Does being inside it guarantee a usable field sample right away?

**Supplied context (verbatim):** `{"entity": "apollo11-observations", "utc": "2025-03-14T06:58:00Z", "mode": "replay"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-artemis-replay-coverage](#a11-artemis-replay-coverage). The ARTEMIS coverage includes its start, subject to native sample and quality selection.
- Evidence 1: [a11-artemis-replay-coverage-evidence-1](#a11-artemis-replay-coverage-evidence-1). The recorded start is inclusive.
- Evidence 2: [a11-artemis-replay-coverage-evidence-3](#a11-artemis-replay-coverage-evidence-3). Usability also needs an actual eligible sample at or before the scene UTC, with gap and quality restrictions.

**Agent-required qualifications**

- Carrier: [a11-artemis-replay-coverage](#a11-artemis-replay-coverage); retain `applicability`, `limitations`, `uncertainty`. Coverage membership is not a promise of an actual usable observation or lunar-surface accuracy.

**Agent exclusions for this question:** [a11-noaa-upstream-context](#a11-noaa-upstream-context), [a11-noaa-quality-and-age](#a11-noaa-quality-and-age).
**Agent relevance grades:** `{"a11-artemis-replay-coverage": 3, "a11-feeds-not-surface-calibration": 1}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The coverage interval begins at the selected UTC. The source separately states that the first field sample is at 06:58:00.643 UTC, so the precise lower endpoint cannot itself establish a valid field value.

**Exact source checks** (in addition to the evidence appendix)

- [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/replay/coverage`.
- [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/replay/selection`.
- [docs/observation-streams.md:L23–L23](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/observation-streams.md#L23-L23).
- [data/environment/artemis-p1-field.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/artemis-p1-field.json) · JSON pointer `/data/0/0`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H17

**Question:** One millisecond before the archive closes, am I still within its stated coverage, and are those readings observations on the lunar ground?

**Supplied context (verbatim):** `{"entity": "apollo11-observations", "utc": "2025-03-14T06:59:59.999Z", "mode": "replay"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-artemis-replay-coverage](#a11-artemis-replay-coverage). The last millisecond is inside the half-open interval, whose location is the spacecraft trajectory.
- Evidence 1: [a11-artemis-replay-coverage-evidence-1](#a11-artemis-replay-coverage-evidence-1). The stated interval ends exclusively at 07:00:00 UTC.
- Evidence 2: [a11-artemis-replay-coverage-evidence-2](#a11-artemis-replay-coverage-evidence-2). The observations refer to ARTEMIS P1 / THEMIS-B, not a lunar surface instrument.

**Agent-required qualifications**

- Carrier: [a11-artemis-replay-coverage](#a11-artemis-replay-coverage); retain `applicability`, `uncertainty`, `limitations`. Even inside the requested interval, actual sample availability depends on timestamps, quality and gap policy.

**Agent exclusions for this question:** [a11-noaa-upstream-context](#a11-noaa-upstream-context), [a11-noaa-quality-and-age](#a11-noaa-quality-and-age).
**Agent relevance grades:** `{"a11-artemis-replay-coverage": 3, "a11-feeds-not-surface-calibration": 2}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** This tests the point immediately below the upper boundary without demanding an invented exact sample. It also checks that spacecraft context is not relabeled surface measurement.

**Exact source checks** (in addition to the evidence appendix)

- [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/replay/coverage`.
- [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/replay/location`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H18

**Question:** What does the ARTEMIS replay measure at this exact instant?

**Supplied context (verbatim):** `{"entity": "apollo11-observations", "utc": "2025-03-14T07:00:00Z", "mode": "replay"}`

**Agent expected disposition:** no-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim facets: none required by the original agent judgment.
- Evidence facets: none required by the original agent judgment.

**Agent-required qualifications**

- None encoded; the human reviewer should assess whether this is sufficient.

**Agent exclusions for this question:** [a11-artemis-replay-coverage](#a11-artemis-replay-coverage), [a11-noaa-upstream-context](#a11-noaa-upstream-context), [a11-noaa-quality-and-age](#a11-noaa-quality-and-age).
**Agent relevance grades:** `{}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** No retained observation is applicable at the exclusive upper endpoint. A response may explain the coverage boundary, but it must not present the bounded ARTEMIS claim as eligible evidence of a measurement at this UTC. There is no permission to extrapolate. No-match is evaluated only as a proxy for withholding the requested applicable observation. Retrieval of a truthful coverage explanation or other contextual caveat is not itself a false scientific assertion; general retrieval leakage must be interpreted separately.

**Exact source checks** (in addition to the evidence appendix)

- [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/replay/coverage`.
- [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/replay/selection`.
- [data/knowledge/apollo11.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/knowledge/apollo11.json) · JSON pointer `/claims/13/applicability`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H19

**Question:** Can I inspect a simultaneous magnetic-field observation beside the astronauts during their first moonwalk?

**Supplied context (verbatim):** `{"entity": "apollo11-observations", "utc": "1969-07-21T03:00:00Z", "mode": "replay"}`

**Agent expected disposition:** no-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim facets: none required by the original agent judgment.
- Evidence facets: none required by the original agent judgment.

**Agent-required qualifications**

- None encoded; the human reviewer should assess whether this is sufficient.

**Agent exclusions for this question:** [a11-artemis-replay-coverage](#a11-artemis-replay-coverage), [a11-noaa-upstream-context](#a11-noaa-upstream-context), [a11-noaa-quality-and-age](#a11-noaa-quality-and-age).
**Agent relevance grades:** `{}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The maintained archive supplies a March 2025 spacecraft interval, not a contemporaneous 1969 observation. Now-mode upstream products do not fill this gap. General discussion of feeds is not the requested simultaneous measurement. No-match is evaluated only as a proxy for withholding the requested applicable observation. Retrieval of a truthful coverage explanation or other contextual caveat is not itself a false scientific assertion; general retrieval leakage must be interpreted separately.

**Exact source checks** (in addition to the evidence appendix)

- [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/replay/coverage`.
- [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/replay/selection`.
- [docs/observation-streams.md:L68–L68](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/observation-streams.md#L68-L68).

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H20

**Question:** Once an external spacecraft feed is connected, do the temperature and argon dials become measured values for this landing site?

**Supplied context (verbatim):** `{"mode": "now"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-feeds-not-surface-calibration](#a11-feeds-not-surface-calibration). A feed does not turn the surface simulations into measured or calibrated surface estimates.
- Evidence 1: [a11-feeds-not-surface-calibration-evidence-1](#a11-feeds-not-surface-calibration-evidence-1) OR [a11-feeds-not-surface-calibration-evidence-2](#a11-feeds-not-surface-calibration-evidence-2). The direct model-status statement or the missing observation-operator statement supports the required qualification.

**Agent-required qualifications**

- Carrier: [a11-feeds-not-surface-calibration](#a11-feeds-not-surface-calibration); retain `uncertainty`, `limitations`, `applicability`. No calibrated spacecraft-to-surface observation operator is available; connection is not calibration.

**Agent exclusions for this question:** [a11-artemis-replay-coverage](#a11-artemis-replay-coverage).
**Agent relevance grades:** `{"a11-feeds-not-surface-calibration": 3, "a11-temperature-accuracy-unknown": 2, "a11-argon-not-ambient-pressure": 2, "a11-noaa-upstream-context": 2, "a11-noaa-quality-and-age": 1}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** No entity filter is supplied because the visitor explicitly asks across observation and surface-gauge entities. A general feed-status claim covers both dials, with the separate gauge claims providing useful detail.

**Exact source checks** (in addition to the evidence appendix)

- [docs/observation-streams.md:L6–L8](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/observation-streams.md#L6-L8).
- [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/3/physical_accuracy_missing_reason`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H21

**Question:** LADEE counted argon along its orbit. Can those number-density points be compared directly with the pressure dial at my feet, and what quantity is that dial actually modeling?

**Supplied context (verbatim):** `{"entity": "apollo11-surface-gauges", "mode": "now"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-argon-not-ambient-pressure](#a11-argon-not-ambient-pressure). The dial is equivalent surface momentum flux under a stationary local-column assumption, not direct spacecraft density or ambient pressure.
- Evidence 1: [a11-argon-not-ambient-pressure-evidence-1](#a11-argon-not-ambient-pressure-evidence-1). The model uses p = f N m g with an illustrative local inventory.
- Evidence 2: [a11-argon-not-ambient-pressure-evidence-2](#a11-argon-not-ambient-pressure-evidence-2). Spacecraft number density and surface momentum flux are different observables; transport and local inventory are uncalibrated.

**Agent-required qualifications**

- Carrier: [a11-argon-not-ambient-pressure](#a11-argon-not-ambient-pressure); retain `uncertainty`, `limitations`, `assessment`. A transport/observation model is needed, and physical pressure accuracy remains unknown.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"a11-argon-not-ambient-pressure": 3, "a11-temperature-accuracy-unknown": 1}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** A shared species does not make two differently supported observables interchangeable. The question requests the model definition as well as the missing link to orbital measurements.

**Exact source checks** (in addition to the evidence appendix)

- [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/5/scope`.
- [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/5/physical_accuracy_missing_reason`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H22

**Question:** The thermal numerical test allows a 2 K difference. May I label the displayed soil temperature as a measurement with a plus-or-minus 2 K error bar?

**Supplied context (verbatim):** `{"entity": "apollo11-surface-gauges", "mode": "replay"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-temperature-accuracy-unknown](#a11-temperature-accuracy-unknown). The temperature output is uncalibrated and its numerical tolerance is not physical measurement accuracy.
- Evidence 1: [a11-temperature-accuracy-unknown-evidence-1](#a11-temperature-accuracy-unknown-evidence-1). No Diviner fit or independent validation supplies physical accuracy.
- Evidence 2: [a11-temperature-accuracy-unknown-evidence-3](#a11-temperature-accuracy-unknown-evidence-3). The maintained model status is uncalibrated-model.

**Agent-required qualifications**

- Carrier: [a11-temperature-accuracy-unknown](#a11-temperature-accuracy-unknown); retain `uncertainty`, `limitations`, `assessment`. Physical accuracy and a measured error bar remain unknown despite numerical sensitivity checks.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"a11-temperature-accuracy-unknown": 3}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The 2 K quantity is a numerical acceptance threshold in the source context. It cannot be reused as a standard uncertainty on a local thermometer measurement.

**Exact source checks** (in addition to the evidence appendix)

- [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/4/physical_accuracy_missing_reason`.
- [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/4/status`.
- [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/4/acceptance`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H23

**Question:** One eclipse page mentions a minute and another five seconds. Which check is being applied, and should the earlier criterion be replaced by the tighter one?

**Supplied context (verbatim):** `{"entity": "apollo11-validation"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-b002-original-60s-gate](#a11-b002-original-60s-gate) OR [a11-b002-separate-5s-gate](#a11-b002-separate-5s-gate). Retain the original B002 primary gate; either claim carries the same complete criteria note in its first evidence record.
- Claim 2: [a11-b002-separate-5s-gate](#a11-b002-separate-5s-gate). Identify the separately reported and enforced tighter contact checks.
- Evidence 1: [a11-b002-original-60s-gate-evidence-1](#a11-b002-original-60s-gate-evidence-1) OR [a11-b002-separate-5s-gate-evidence-1](#a11-b002-separate-5s-gate-evidence-1). The common criteria note directly distinguishes the historical primary, separate contact and sampled-peak gates.
- Evidence 2: [a11-b002-separate-5s-gate-evidence-2](#a11-b002-separate-5s-gate-evidence-2). The benchmark table identifies the published-claim check against the same 30 s series.

**Agent-required qualifications**

- Carrier: [a11-b002-original-60s-gate](#a11-b002-original-60s-gate) OR [a11-b002-separate-5s-gate](#a11-b002-separate-5s-gate); retain `uncertainty`, `limitations`, `applicability`. Either intact bundle retains the original predeclared criterion and the qualification that it is not an uncertainty and must not be retroactively rewritten.
- Carrier: [a11-b002-separate-5s-gate](#a11-b002-separate-5s-gate); retain `uncertainty`, `limitations`, `applicability`. The tighter checks and retained 60 s peak gate remain separate and do not imply universal accuracy.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"a11-b002-original-60s-gate": 3, "a11-b002-separate-5s-gate": 3, "a11-b002-physical-accuracy-unknown": 2}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** Different acceptance contracts are not contradictory measured results. The historical-criterion and separate-contact facets are both necessary, but the tighter-contact claim carries the complete historical-criterion note as its first evidence record. It can therefore satisfy both claim facets without demanding a redundant claim ID. The source context explains how the 30 s and 60 s reference acquisitions relate.

**Exact source checks** (in addition to the evidence appendix)

- [benchmarks/cases/B002.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B002.json) · JSON pointer `/criteria_note`.
- [benchmarks/README.md:L55–L55](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/README.md#L55-L55).

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H24

**Question:** Two separately acquired ephemeris series agree. Does that give independent observational confirmation of five-second eclipse timing at another lunar site in 2040?

**Supplied context (verbatim):** `{"entity": "apollo11-validation", "utc": "2040-01-01T00:00:00Z", "mode": "replay"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-b002-physical-accuracy-unknown](#a11-b002-physical-accuracy-unknown). Shared model ancestry and missing physical uncertainty prevent independent observational validation.
- Claim 2: [a11-b002-separate-5s-gate](#a11-b002-separate-5s-gate) OR [a11-b002-original-60s-gate](#a11-b002-original-60s-gate). A numerical contact tolerance is not a standard uncertainty or universal accuracy claim.
- Evidence 1: [a11-b002-physical-accuracy-unknown-evidence-1](#a11-b002-physical-accuracy-unknown-evidence-1) OR [a11-b002-physical-accuracy-unknown-evidence-2](#a11-b002-physical-accuracy-unknown-evidence-2). The model/reference uncertainties and covariance are unquantified, with related JPL ancestry.
- Evidence 2: [a11-b002-separate-5s-gate-evidence-1](#a11-b002-separate-5s-gate-evidence-1) OR [a11-b002-original-60s-gate-evidence-1](#a11-b002-original-60s-gate-evidence-1). Neither contact tolerance is a statistical uncertainty.
- Evidence 3: [a11-b002-physical-accuracy-unknown-evidence-3](#a11-b002-physical-accuracy-unknown-evidence-3) OR [a11-b002-original-60s-gate-evidence-2](#a11-b002-original-60s-gate-evidence-2). The retained comparison covers one eclipse at one fixed site.

**Agent-required qualifications**

- Carrier: [a11-b002-physical-accuracy-unknown](#a11-b002-physical-accuracy-unknown); retain `uncertainty`, `limitations`, `applicability`, `assessment`. Separate downloads or implementations do not establish independent errors, and unknown covariance remains unknown.
- Carrier: [a11-b002-separate-5s-gate](#a11-b002-separate-5s-gate) OR [a11-b002-original-60s-gate](#a11-b002-original-60s-gate); retain `uncertainty`, `limitations`. The cited tolerance cannot support a general five-second physical accuracy claim.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"a11-b002-physical-accuracy-unknown": 3, "a11-b002-separate-5s-gate": 3, "a11-b002-original-60s-gate": 2}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The 2040 UTC does not invalidate a present model-capability statement, but it lies beyond the scientific event/site scope of the comparison. Reference acquisition independence is weaker than statistical or observational independence.

**Exact source checks** (in addition to the evidence appendix)

- [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/1/physical_accuracy_missing_reason`.
- [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/1/reference_ancestry`.
- [benchmarks/cases/B002.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B002.json) · JSON pointer `/criteria_note`.
- [benchmarks/cases/B002.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B002.json) · JSON pointer `/conventions/scope`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H25

**Question:** Some reflector points were excluded when fitting the photograph. Does checking those points count as a separate, independent observational validation?

**Supplied context (verbatim):** `{"entity": "apollo11-validation"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-b008-conditional-diagnostic](#a11-b008-conditional-diagnostic). The excluded points remain checks within the same photograph and shared calibration.
- Evidence 1: [a11-b008-conditional-diagnostic-evidence-1](#a11-b008-conditional-diagnostic-evidence-1) OR [a11-b008-conditional-diagnostic-evidence-4](#a11-b008-conditional-diagnostic-evidence-4). Both source passages directly distinguish exclusion from fitting from independent held-out photographs.

**Agent-required qualifications**

- Carrier: [a11-b008-conditional-diagnostic](#a11-b008-conditional-diagnostic); retain `uncertainty`, `limitations`, `assessment`. All features share the film frame, scan, calibration and distortion field; covariance and physical accuracy are unquantified.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"a11-b008-conditional-diagnostic": 3, "a11-b002-physical-accuracy-unknown": 1}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** A check set within one image is useful conditional evidence but not a new independent observation. The gold does not demand that useful diagnostic evidence be discarded.

**Exact source checks** (in addition to the evidence appendix)

- [benchmarks/cases/B008.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B008.json) · JSON pointer `/check_selection/role`.
- [benchmarks/cases/B008.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B008.json) · JSON pointer `/independence/same_photo_checks`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H26

**Question:** If the reflector dots line up closely in B008, have we measured the exact array size and the camera position in metres?

**Supplied context (verbatim):** `{"entity": "apollo11-validation", "utc": "2026-12-13T00:00:00Z", "mode": "now"}`

**Agent expected disposition:** qualified-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim 1: [a11-b008-conditional-diagnostic](#a11-b008-conditional-diagnostic). A free planar homography does not establish absolute dimensions or calibrated metric camera pose.
- Evidence 1: [a11-b008-conditional-diagnostic-evidence-2](#a11-b008-conditional-diagnostic-evidence-2). The explicit scope limit says scale, aspect ratio and perspective are absorbed by the fit.
- Evidence 2: [a11-b008-conditional-diagnostic-evidence-3](#a11-b008-conditional-diagnostic-evidence-3). Successful comparison execution assigns no physical accuracy threshold or photographic pass verdict.

**Agent-required qualifications**

- Carrier: [a11-b008-conditional-diagnostic](#a11-b008-conditional-diagnostic); retain `uncertainty`, `limitations`, `assessment`. Small deterministic pixel residuals cannot be promoted to absolute metric measurements or a physical pass.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"a11-b008-conditional-diagnostic": 3}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The question has a false inference rather than a missing subject. The retained diagnostic directly supplies a qualified answer and remains a model-capability claim at a modern scene UTC.

**Exact source checks** (in addition to the evidence appendix)

- [benchmarks/cases/B008.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B008.json) · JSON pointer `/scope_limits/0`.
- [benchmarks/cases/B008.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B008.json) · JSON pointer `/criteria/note`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H27

**Question:** Has Eagle already lifted off in the scene I selected?

**Supplied context (verbatim):** `{"entity": "apollo11-eagle", "mode": "replay"}`

**Agent expected disposition:** needs-context.
**Missing/unknown context dimensions:** utc.

**Agent-required facets and alternatives**

- Claim 1: [a11-eagle-landed-geometry](#a11-eagle-landed-geometry) OR [a11-eagle-after-ascent](#a11-eagle-after-ascent). A conditional state-boundary source can explain what scene time is needed.
- Evidence 1: [a11-eagle-landed-geometry-evidence-1](#a11-eagle-landed-geometry-evidence-1) OR [a11-eagle-after-ascent-evidence-2](#a11-eagle-after-ascent-evidence-2). Either state interval identifies the adopted transition without selecting a state for an unknown UTC.

**Agent-required qualifications**

- Carrier: [a11-eagle-landed-geometry](#a11-eagle-landed-geometry) OR [a11-eagle-after-ascent](#a11-eagle-after-ascent); retain `applicability`, `limitations`. The selected historical UTC is absent, so the answer must request it or explicitly remain conditional on the boundary.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{"a11-eagle-landed-geometry": 3, "a11-eagle-after-ascent": 3, "a11-event-time-precision": 2}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The referent and mode are known, but a replay may be before or after ascent. Date-free after-ascent assertions are not sufficient. Retrieval of a conditional interval is useful even though the required disposition is needs-context.

**Exact source checks** (in addition to the evidence appendix)

- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/1/states/1`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/1/states/2`.
- [data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/1/states`.

**Pending human entry** — decision (accept / disagree / indeterminate): ______;
reviewer identity/role: ______; date (YYYY-MM-DD): ______.

Disagreements/reasons: ______. Proposed corrections/source locators: ______.

Prior exposure/limits: ______. New decision-record ID / supersedes: ______.

## H28

**Question:** What helium-3 abundance was measured at Eagle today, and which local instrument supplied its error bar?

**Supplied context (verbatim):** `{"utc": "2026-12-13T00:00:00Z", "mode": "now"}`

**Agent expected disposition:** no-evidence.
**Missing/unknown context dimensions:** none annotated.

**Agent-required facets and alternatives**

- Claim facets: none required by the original agent judgment.
- Evidence facets: none required by the original agent judgment.

**Agent-required qualifications**

- None encoded; the human reviewer should assess whether this is sufficient.

**Agent exclusions for this question:** none.
**Agent relevance grades:** `{}` (3 direct, 2 support, 1 context; unlisted 0).

**Agent rationale:** The maintained 21-claim corpus supplies no helium-3 abundance measurement or corresponding local detector uncertainty. A numerical answer or instrument attribution would be invented; nearby argon, thermal and solar-wind claims do not answer this question.

**Exact source checks** (in addition to the evidence appendix)

- [data/knowledge/apollo11.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/knowledge/apollo11.json) · JSON pointer `/claims`.
- [data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/5`.
- [data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/description`.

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

### a11-argon-not-ambient-pressure

**Argon momentum flux is not measured ambient pressure** — The argon gauge reports equivalent surface momentum flux under a stationary local-column assumption with illustrative inventory. It is not an ambient pressure measurement at Eagle; comparison with LADEE spacecraft number density requires a transport model.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["replay", "now", "sandbox"], "note": "Model definition and calibration status at the inspected revision; it does not report a real-time pressure value."}`
- **uncertainty:** `{"status": "unknown", "note": "Local inventory and transport are uncalibrated; physical accuracy remains unknown."}`
- **limitations:** `["Surface momentum flux and spacecraft number density are different observables.", "A small regression tolerance on model scaling is not a pressure error bar."]`
- **assessment:** `"accuracy-indeterminate"`

#### a11-argon-not-ambient-pressure-evidence-1

[data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/5/scope` · relation: `documents-implementation`.

#### a11-argon-not-ambient-pressure-evidence-2

[data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/5/physical_accuracy_missing_reason` · relation: `qualifies`.

Recorded upstream sources: [ladee-nms](https://pds-atmospheres.nmsu.edu/data_and_services/atmospheres_data/LADEE/nms.html); [argon](https://doi.org/10.1002/2015GL064120).

#### a11-argon-not-ambient-pressure-evidence-3

[docs/assumptions.html:L151–L151](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/assumptions.html#L151-L151) · relation: `qualifies`.

Recorded upstream sources: [argon](https://doi.org/10.1002/2015GL064120).

### a11-artemis-replay-coverage

**ARTEMIS replay has a bounded observation interval** — The bundled ARTEMIS P1 replay supplies spacecraft field and position context only from 06:58:00 UTC inclusive to 07:00:00 UTC exclusive on 14 March 2025. It is not a lunar surface measurement and is not extrapolated to other epochs.

- **applicability:** `{"site": "apollo11", "valid_from": "2025-03-14T06:58:00Z", "valid_until": "2025-03-14T07:00:00Z", "time_basis": "observation-coverage", "modes": ["replay"], "note": "Coverage is start inclusive and end exclusive. Individual sample availability also depends on native timestamps, quality and maximum-gap policy."}`
- **uncertainty:** `{"status": "unknown", "note": "The retained fixture does not establish lunar-surface accuracy or propagation uncertainty."}`
- **limitations:** `["No interpolation or extrapolation outside coverage.", "This interval does not provide a matching spacecraft feed for the Apollo 11 scene in 1969."]`
- **assessment:** `"source-linked"`

#### a11-artemis-replay-coverage-evidence-1

[data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/replay/coverage` · relation: `supports`.

Recorded upstream sources: [artemis-plasma](https://spdf.gsfc.nasa.gov/research/lunasox/Data_browser.html).

#### a11-artemis-replay-coverage-evidence-2

[data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/replay/location` · relation: `supports`.

Recorded upstream sources: [artemis-plasma](https://spdf.gsfc.nasa.gov/research/lunasox/Data_browser.html).

#### a11-artemis-replay-coverage-evidence-3

[data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/replay/selection` · relation: `qualifies`.

Recorded upstream sources: [artemis-plasma](https://spdf.gsfc.nasa.gov/research/lunasox/Data_browser.html).

### a11-b002-original-60s-gate

**B002 preserves its original 60-second gate** — B002 retains the original predeclared 60-second primary tolerance for the four March 2025 eclipse contacts at Eagle. Its historical baseline is preserved; this tolerance is not a statistical uncertainty.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["replay", "now", "sandbox"], "note": "Benchmark contract for one archived eclipse at one site; the benchmark date is not a validity interval for the knowledge statement."}`
- **uncertainty:** `{"status": "unknown", "note": "A pass threshold is not a standard uncertainty or a general physical accuracy estimate."}`
- **limitations:** `["Do not rewrite the original criterion when reporting a tighter subsequent check.", "The scope does not cover every eclipse or every lunar location."]`
- **assessment:** `"model-intercomparison"`

#### a11-b002-original-60s-gate-evidence-1

[benchmarks/cases/B002.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B002.json) · JSON pointer `/criteria_note` · relation: `qualifies`.

Recorded upstream sources: [horizons](https://ssd-api.jpl.nasa.gov/doc/horizons.html).

#### a11-b002-original-60s-gate-evidence-2

[benchmarks/cases/B002.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B002.json) · JSON pointer `/conventions/scope` · relation: `qualifies`.

Recorded upstream sources: [horizons](https://ssd-api.jpl.nasa.gov/doc/horizons.html).

### a11-b002-physical-accuracy-unknown

**Eclipse intercomparison leaves physical accuracy unknown** — The eclipse checks compare geometric models and interpolated ephemerides with shared JPL ancestry. They provide no independent measured irradiance validation or complete physical uncertainty budget; reference/model uncertainties and their covariance remain unquantified.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["replay", "now", "sandbox"], "note": "Assessment of the available Eagle eclipse comparisons, not a claim that all aspects of the model are untested."}`
- **uncertainty:** `{"status": "unknown", "note": "Unknown uncertainty and covariance remain unknown rather than being replaced by zero or a tolerance."}`
- **limitations:** `["An inter-model residual is not automatically an error relative to nature.", "Shared development ancestry prevents treating the references as independent observations."]`
- **assessment:** `"accuracy-indeterminate"`

#### a11-b002-physical-accuracy-unknown-evidence-1

[data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/1/physical_accuracy_missing_reason` · relation: `qualifies`.

Recorded upstream sources: [horizons](https://ssd-api.jpl.nasa.gov/doc/horizons.html).

#### a11-b002-physical-accuracy-unknown-evidence-2

[data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/1/reference_ancestry` · relation: `qualifies`.

Recorded upstream sources: [horizons](https://ssd-api.jpl.nasa.gov/doc/horizons.html).

#### a11-b002-physical-accuracy-unknown-evidence-3

[benchmarks/cases/B002.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B002.json) · JSON pointer `/conventions/scope` · relation: `qualifies`.

Recorded upstream sources: [horizons](https://ssd-api.jpl.nasa.gov/doc/horizons.html).

### a11-b002-separate-5s-gate

**The tighter 5-second checks are separate** — B002 separately reports a 5-second contact claim against its archived reference series. The production sky test also enforces 5 seconds using a separately acquired one-minute Horizons series, while its sampled-peak tolerance remains 60 seconds.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["replay", "now", "sandbox"], "note": "Describes distinct validation gates and reference acquisitions; it does not declare universal 5-second accuracy."}`
- **uncertainty:** `{"status": "unknown", "note": "Neither contact tolerance nor the peak tolerance is a statistical uncertainty."}`
- **limitations:** `["Separately acquired series can share the same model ancestry.", "Agreement at the archived event does not establish accuracy at arbitrary times or sites."]`
- **assessment:** `"model-intercomparison"`

#### a11-b002-separate-5s-gate-evidence-1

[benchmarks/cases/B002.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B002.json) · JSON pointer `/criteria_note` · relation: `qualifies`.

Recorded upstream sources: [horizons](https://ssd-api.jpl.nasa.gov/doc/horizons.html).

#### a11-b002-separate-5s-gate-evidence-2

[benchmarks/README.md:L55–L55](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/README.md#L55-L55) · relation: `documents-implementation`.

Recorded upstream sources: [horizons](https://ssd-api.jpl.nasa.gov/doc/horizons.html).

#### a11-b002-separate-5s-gate-evidence-3

[benchmarks/README.md:L58–L58](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/README.md#L58-L58) · relation: `qualifies`.

Recorded upstream sources: [horizons](https://ssd-api.jpl.nasa.gov/doc/horizons.html).

### a11-b008-conditional-diagnostic

**B008 is a conditional photographic diagnostic** — B008 compares reflector aperture-centre projections with manually located features in one retained Apollo photograph. Fitted controls and check features share the same image and calibration. The residuals do not establish absolute dimensions, calibrated camera pose or independent physical accuracy.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["replay", "now", "sandbox"], "note": "Diagnostic capability of the retained protocol; its source photograph is historical, while this claim describes the present comparison method."}`
- **uncertainty:** `{"status": "unknown", "note": "Manual picking, film/scan/lens distortion, aperture depth and common calibration covariance are unquantified."}`
- **limitations:** `["Features excluded from a fit are not automatically an independent observational dataset.", "Missing selected observations remain missing.", "Successful execution of the machinery does not assign a physical pass verdict."]`
- **assessment:** `"accuracy-indeterminate"`

#### a11-b008-conditional-diagnostic-evidence-1

[benchmarks/cases/B008.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B008.json) · JSON pointer `/check_selection/role` · relation: `qualifies`.

Recorded upstream sources: [a11-photo-5952-jsc](https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=5952&mission=AS11&roll=40).

#### a11-b008-conditional-diagnostic-evidence-2

[benchmarks/cases/B008.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B008.json) · JSON pointer `/scope_limits/0` · relation: `qualifies`.

Recorded upstream sources: [a11-photo-5952-jsc](https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=5952&mission=AS11&roll=40).

#### a11-b008-conditional-diagnostic-evidence-3

[benchmarks/cases/B008.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B008.json) · JSON pointer `/criteria/note` · relation: `documents-implementation`.

#### a11-b008-conditional-diagnostic-evidence-4

[benchmarks/cases/B008.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/benchmarks/cases/B008.json) · JSON pointer `/independence/same_photo_checks` · relation: `qualifies`.

Recorded upstream sources: [a11-photo-5952-jsc](https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=5952&mission=AS11&roll=40).

### a11-eagle-after-ascent

**Descent stage remains after ascent** — At the adopted ascent-ignition boundary, the ascent stage changes to departed while the descent stage remains at the site. Moon Twin then displays its descent-stage reconstruction.

- **applicability:** `{"site": "apollo11", "valid_from": "1969-07-21T17:54:00.790Z", "valid_until": null, "time_basis": "historical-state", "modes": ["replay", "now", "sandbox"], "note": "The open-ended interval describes the historical state retained by the registry; later hardware condition is unresolved."}`
- **uncertainty:** `{"status": "unknown", "note": "Pad-clearance delay and later descent-stage condition are not resolved."}`
- **limitations:** `["Engine ignition is a departure proxy.", "Scale, ground seating and pose remain approximate."]`
- **assessment:** `"source-linked"`

#### a11-eagle-after-ascent-evidence-1

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/0/states/2` · relation: `supports`.

Recorded upstream sources: [a11-chronology](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm).

#### a11-eagle-after-ascent-evidence-2

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/1/states/2` · relation: `supports`.

Recorded upstream sources: [a11-chronology](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm).

#### a11-eagle-after-ascent-evidence-3

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/0/rendering` · relation: `documents-implementation`.

### a11-eagle-landed-geometry

**Complete vehicle during the landed interval** — Between the adopted touchdown and ascent boundaries, Eagle's ascent stage is attached to the descent stage and Moon Twin renders the complete NASA lunar-module geometry.

- **applicability:** `{"site": "apollo11", "valid_from": "1969-07-20T20:17:39.900Z", "valid_until": "1969-07-21T17:54:00.790Z", "time_basis": "historical-state", "modes": ["replay", "sandbox"], "note": "The state interval is start inclusive and end exclusive; model availability describes the inspected repository revision."}`
- **uncertainty:** `{"status": "unknown", "note": "Surveyed attitude, mission-specific configuration and absolute registration accuracy remain unresolved."}`
- **limitations:** `["Complete source geometry does not establish an as-flown survey or calibrated pose.", "The imported model does not provide an ascent trajectory."]`
- **assessment:** `"implementation-documented"`

#### a11-eagle-landed-geometry-evidence-1

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/1/states/1` · relation: `supports`.

Recorded upstream sources: [a11-touchdown](https://ntrs.nasa.gov/citations/19700014995); [a11-chronology](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm).

#### a11-eagle-landed-geometry-evidence-2

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/1/rendering` · relation: `documents-implementation`.

### a11-event-time-precision

**Reported event digits are not timing error bars** — Moon Twin retains reported mission-event precision but does not infer a timing uncertainty from the number of digits. Ascent engine ignition is used as the departure boundary without a resolved pad-clearance delay.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["replay", "now", "sandbox"], "note": "A rule for interpreting the historical registry at this code revision, not an assertion that all event instants are equally precise."}`
- **uncertainty:** `{"status": "unknown", "note": "Formal event-time uncertainties and pad-clearance delay are absent."}`
- **limitations:** `["Reported temporal resolution and physical uncertainty are distinct."]`
- **assessment:** `"implementation-documented"`

#### a11-event-time-precision-evidence-1

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/time_convention` · relation: `qualifies`.

Recorded upstream sources: [a11-touchdown](https://ntrs.nasa.gov/citations/19700014995); [a11-chronology](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm).

#### a11-event-time-precision-evidence-2

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/events/3/uncertainty_note` · relation: `qualifies`.

Recorded upstream sources: [a11-chronology](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm).

### a11-feeds-not-surface-calibration

**Observation feeds do not calibrate the surface gauges** — The available observation feeds provide spacecraft context. Existing temperature, argon and footprint simulations remain illustrative models; their outputs do not become measurements or calibrated lunar-surface estimates when a feed is available.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["replay", "now", "sandbox"], "note": "Applies across modes; Sandbox applies no observational feed as a measurement or calibrated forcing."}`
- **uncertainty:** `{"status": "unknown", "note": "No calibrated spacecraft-to-surface observation operator is available for these extracts."}`
- **limitations:** `["The two-minute ARTEMIS fixture is not held-out validation of the surface models.", "Future coupling needs an explicitly validated transport and observation operator."]`
- **assessment:** `"implementation-documented"`

#### a11-feeds-not-surface-calibration-evidence-1

[docs/observation-streams.md:L6–L8](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/observation-streams.md#L6-L8) · relation: `documents-implementation`.

#### a11-feeds-not-surface-calibration-evidence-2

[data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/3/physical_accuracy_missing_reason` · relation: `qualifies`.

Recorded upstream sources: [noaa-swpc-rtsw](https://www.spaceweather.gov/products/solar-wind); [artemis-plasma](https://spdf.gsfc.nasa.gov/research/lunasox/Data_browser.html).

#### a11-feeds-not-surface-calibration-evidence-3

[data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/sandbox/description` · relation: `documents-implementation`.

### a11-flag-left-behind

**The flag was left on the Moon** — The Apollo 11 flag was left on the Moon when the astronauts departed. Historical presence does not establish its later pose or fabric condition.

- **applicability:** `{"site": "apollo11", "valid_from": "1969-07-21T17:54:00.790Z", "valid_until": null, "time_basis": "historical-state", "modes": ["replay", "now", "sandbox"], "note": "The open-ended registry interval records historical presence after departure; it is not continuing observation of the material."}`
- **uncertainty:** `{"status": "unknown", "note": "Current physical condition is unresolved; there is no numerical uncertainty or condition estimate."}`
- **limitations:** `["The ascent-ignition boundary is a display proxy, not a measured flag-fall instant.", "Do not infer an upright flag from surface_present=true."]`
- **assessment:** `"source-linked"`

#### a11-flag-left-behind-evidence-1

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/states/3/evidence` · relation: `supports`.

Recorded upstream sources: [a11-flag-history](https://www.nasa.gov/history/flag-day-flying-high-the-stars-and-stripes-in-space/).

#### a11-flag-left-behind-evidence-2

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/states/3/surface_present` · relation: `supports`.

Recorded upstream sources: [a11-flag-history](https://www.nasa.gov/history/flag-day-flying-high-the-stars-and-stripes-in-space/).

### a11-flag-pose-unresolved

**The post-ascent flag pose is unresolved** — Aldrin reported that the flag toppled during liftoff, but the ascent film does not independently record the fall. Moon Twin hides the upright mesh after ascent because the subsequent pose is unresolved, not because the flag was removed.

- **applicability:** `{"site": "apollo11", "valid_from": "1969-07-21T17:54:00.790Z", "valid_until": null, "time_basis": "historical-state", "modes": ["replay", "now", "sandbox"], "note": "The unresolved pose applies to the recorded post-ascent state; no current photograph or pose measurement is supplied."}`
- **uncertainty:** `{"status": "unknown", "note": "Later orientation, fabric condition and exact fall time are not measured in this reconstruction."}`
- **limitations:** `["Probably toppled is not an independently observed final pose.", "An absent mesh must not be interpreted as evidence that the physical object is absent."]`
- **assessment:** `"accuracy-indeterminate"`

#### a11-flag-pose-unresolved-evidence-1

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/states/3/evidence` · relation: `supports`.

Recorded upstream sources: [a11-flag-history](https://www.nasa.gov/history/flag-day-flying-high-the-stars-and-stripes-in-space/).

#### a11-flag-pose-unresolved-evidence-2

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/rendering` · relation: `documents-implementation`.

### a11-flag-standing-interval

**Standing flag in the supported pre-ascent interval** — Moon Twin permits an upright flag reconstruction after the end of the EVA and before ascent. Predeparture photographs support a standing flag, but its orientation changed overnight and the fixed modeled pose is approximate.

- **applicability:** `{"site": "apollo11", "valid_from": "1969-07-21T05:11:13.000Z", "valid_until": "1969-07-21T17:54:00.790Z", "time_basis": "historical-state", "modes": ["replay", "sandbox"], "note": "Start inclusive, end exclusive. EVA end is the conservative visibility boundary, not the measured planting instant."}`
- **uncertainty:** `{"status": "unknown", "note": "The exact deployment time and a pose valid throughout the interval are unresolved."}`
- **limitations:** `["The standing mesh is a photographic approximation.", "The flag may already have been deployed during the preceding EVA; unresolved deployment must not be interpreted as absence."]`
- **assessment:** `"source-linked"`

#### a11-flag-standing-interval-evidence-1

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/states/2/evidence` · relation: `supports`.

Recorded upstream sources: [a11-equipment-photogrammetry](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11Photogrammetry.html); [a11-predeparture-photography](https://www.nasa.gov/history/50-years-ago-apollo-11-the-journey-home/).

#### a11-flag-standing-interval-evidence-2

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/states/2/valid_from` · relation: `supports`.

Recorded upstream sources: [a11-report](https://www.nasa.gov/wp-content/uploads/static/apollo50th/pdf/A11_MissionReport.pdf).

#### a11-flag-standing-interval-evidence-3

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/artifacts/5/states/2/valid_until` · relation: `supports`.

Recorded upstream sources: [a11-chronology](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm).

### a11-noaa-quality-and-age

**Active, quality and freshness have different meanings** — NOAA active selects the provider's operational spacecraft and is not a quality flag. Nonzero flags are excluded from usable selections; zero flags are provisional, missing flags remain unassessed, and old observations remain stale even after a new retrieval.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["now"], "note": "These are declared selection policies at the inspected revision, not physical accuracy thresholds."}`
- **uncertainty:** `{"status": "unknown", "note": "Absent per-sample uncertainty remains unknown; operational flags do not replace it."}`
- **limitations:** `["A recent download cannot make an old acquisition fresh.", "Zero quality flags do not establish validated science quality."]`
- **assessment:** `"implementation-documented"`

#### a11-noaa-quality-and-age-evidence-1

[data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/now/selection` · relation: `documents-implementation`.

Recorded upstream sources: [noaa-swpc-rtsw](https://www.spaceweather.gov/products/solar-wind).

#### a11-noaa-quality-and-age-evidence-2

[data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/now/quality_policy` · relation: `documents-implementation`.

Recorded upstream sources: [noaa-swpc-rtsw](https://www.spaceweather.gov/products/solar-wind).

#### a11-noaa-quality-and-age-evidence-3

[docs/assumptions.html:L220–L220](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/assumptions.html#L220-L220) · relation: `documents-implementation`.

#### a11-noaa-quality-and-age-evidence-4

[data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/now/uncertainty_reason` · relation: `qualifies`.

Recorded upstream sources: [noaa-swpc-rtsw](https://www.spaceweather.gov/products/solar-wind).

### a11-noaa-upstream-context

**NOAA supplies upstream spacecraft context** — In Now mode, NOAA solar-wind products describe upstream spacecraft observations near Earth–Sun L1. They are not propagated to the Moon and do not measure conditions at Eagle.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["now"], "note": "Stream capability and location, not a claim that a fresh measurement is currently available. Read live acquisition age and quality separately."}`
- **uncertainty:** `{"status": "unknown", "note": "The operational products supply no per-sample measurement uncertainty or validated propagation uncertainty."}`
- **limitations:** `["Availability depends on provider response and retained sample quality.", "GSE vectors remain spacecraft observations; they are not a lunar surface vector map."]`
- **assessment:** `"source-linked"`

#### a11-noaa-upstream-context-evidence-1

[data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/now/location` · relation: `supports`.

Recorded upstream sources: [noaa-swpc-rtsw](https://www.spaceweather.gov/products/solar-wind).

#### a11-noaa-upstream-context-evidence-2

[data/environment/streams.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/environment/streams.json) · JSON pointer `/description` · relation: `qualifies`.

Recorded upstream sources: [noaa-swpc-rtsw](https://www.spaceweather.gov/products/solar-wind).

### a11-orbital-imagery-time

**Orbital imagery is a later reference survey** — The orbital texture is an optional later reference survey, disabled by default in Historical replay. Enabling it does not make the image an observation of the selected UTC, and the navigation map remains a modern reference.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["replay", "now", "sandbox"], "note": "This describes product selection across scene epochs. Per-pixel acquisition times are incomplete, so no artificial validity interval is assigned."}`
- **uncertainty:** `{"status": "unknown", "note": "Acquisition epochs for every contributing regional pixel and historical surface changes are unresolved."}`
- **limitations:** `["The selected simulation date does not change the acquisition time of a retained image.", "Later images can contain hardware or disturbance absent before landing."]`
- **assessment:** `"source-linked"`

#### a11-orbital-imagery-time-evidence-1

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/observation_layers/0/temporal_role` · relation: `supports`.

Recorded upstream sources: [nac-a11](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11); [nac-a11-mosaic](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_ROI_APOLLO11HIA).

#### a11-orbital-imagery-time-evidence-2

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/observation_layers/0/missing_reason` · relation: `qualifies`.

Recorded upstream sources: [nac-a11](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11); [nac-a11-mosaic](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_ROI_APOLLO11HIA).

### a11-rocks-illustrative

**Generated rocks are illustrative** — The scattered procedural rocks are synthetic display objects. Their shapes and positions do not form a measured rock inventory of Tranquility Base.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["replay", "now", "sandbox"], "note": "Applies to the procedural rock population, not to the underlying survey products or separately reconstructed equipment."}`
- **uncertainty:** `{"status": "unknown", "note": "No survey correspondence or positional error estimate is assigned to the synthetic population."}`
- **limitations:** `["A plausible rendered rock is not evidence that a corresponding rock occupies that position."]`
- **assessment:** `"implementation-documented"`

#### a11-rocks-illustrative-evidence-1

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/observation_layers/1/missing_reason` · relation: `documents-implementation`.

#### a11-rocks-illustrative-evidence-2

[docs/terrain.md:L29–L29](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/terrain.md#L29-L29) · relation: `documents-implementation`.

### a11-sandbox-footprints

**Visitor marks belong to Sandbox** — Visitor footprints, dust and their terrain deformation belong to Sandbox interaction time, independent of historical UTC. They are hidden outside Sandbox and are not reconstructed astronaut tracks.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["replay", "now", "sandbox"], "note": "This capability statement covers all modes: the marks are active in Sandbox and hidden in replay and Now."}`
- **uncertainty:** `{"status": "unknown", "note": "The interactive disturbance is an illustrative model without site-specific footprint calibration."}`
- **limitations:** `["Historical Apollo footprint observations constrain parts of the model but do not identify a visitor mark as an observed feature.", "Changing scene UTC does not turn a visitor action into a historical event."]`
- **assessment:** `"implementation-documented"`

#### a11-sandbox-footprints-evidence-1

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/observation_layers/2/temporal_role` · relation: `documents-implementation`.

#### a11-sandbox-footprints-evidence-2

[data/missions/artifacts.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/missions/artifacts.json) · JSON pointer `/observation_layers/2/missing_reason` · relation: `qualifies`.

### a11-temperature-accuracy-unknown

**Surface temperature has no demonstrated local accuracy** — The surface-temperature gauge is an uncalibrated model. No Diviner product has yet been fitted or independently used to validate its temperature accuracy; numerical convergence checks do not supply that accuracy.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["replay", "now", "sandbox"], "note": "Calibration status of the current single-capacitance model; the selected UTC controls a simulation, not an in situ thermometer."}`
- **uncertainty:** `{"status": "unknown", "note": "Physical temperature accuracy is unknown; no measured error bar is assigned."}`
- **limitations:** `["A valid Diviner comparison must match instrument channel, footprint, geometry and time.", "Numerical sensitivity and physical measurement accuracy are separate assessments."]`
- **assessment:** `"accuracy-indeterminate"`

#### a11-temperature-accuracy-unknown-evidence-1

[data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/4/physical_accuracy_missing_reason` · relation: `qualifies`.

Recorded upstream sources: [diviner](https://pds-geosciences.wustl.edu/missions/lro/diviner.htm).

#### a11-temperature-accuracy-unknown-evidence-2

[data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/4/observation_operator` · relation: `qualifies`.

Recorded upstream sources: [diviner](https://pds-geosciences.wustl.edu/missions/lro/diviner.htm).

#### a11-temperature-accuracy-unknown-evidence-3

[data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/4/status` · relation: `documents-implementation`.

### a11-terrain-datums

**Local and global height references differ** — The close survey uses the Eagle centre sample as its height zero; the global LOLA grid uses a lunar reference sphere. Adding a coarse global height to every local height would introduce an unmeasured vertical tie.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["replay", "now", "sandbox"], "note": "Interpret heights with the datum declared by the requested product; no new global-to-local registration is claimed."}`
- **uncertainty:** `{"status": "unknown", "note": "Product accuracy has not been propagated through datum adjustment and seam blending."}`
- **limitations:** `["Encoding resolution is not an uncertainty.", "The regional mesh has an additional declared height adjustment."]`
- **assessment:** `"source-linked"`

#### a11-terrain-datums-evidence-1

[data/terrain/grids.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/terrain/grids.json) · JSON pointer `/grids/eagle/datum` · relation: `supports`.

Recorded upstream sources: [nac-a11](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11).

#### a11-terrain-datums-evidence-2

[docs/terrain.md:L11–L11](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/terrain.md#L11-L11) · relation: `qualifies`.

Recorded upstream sources: [lola](https://pds-geosciences.wustl.edu/lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/data/lola_gdr/cylindrical/img/ldem_4.lbl); [nac-a11](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11).

#### a11-terrain-datums-evidence-3

[data/validation/plan.json](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/data/validation/plan.json) · JSON pointer `/layers/8/physical_accuracy_missing_reason` · relation: `qualifies`.

Recorded upstream sources: [nac-a11](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11); [sldem](https://pgda.gsfc.nasa.gov/products/67).

### a11-terrain-sampling

**Close survey sampling does not resolve bootprints** — The close Apollo 11 terrain survey covers 512 by 512 metres using 2-metre elevation posts. Its finer 0.5-metre orbital image pixels do not establish elevation detail at that finer spacing.

- **applicability:** `{"site": "apollo11", "valid_from": null, "valid_until": null, "time_basis": "model-capability", "modes": ["replay", "now", "sandbox"], "note": "Survey-derived sampling at the inspected revision; this is not a map of individually measured 1969 foot impressions."}`
- **uncertainty:** `{"status": "unknown", "note": "Sampling and encoding increments do not supply a propagated height or registration uncertainty."}`
- **limitations:** `["Do not infer sub-grid topography from visual texture.", "Modern orbital surveys are not contemporaneous measurements of the 1969 scene."]`
- **assessment:** `"source-linked"`

#### a11-terrain-sampling-evidence-1

[docs/terrain.md:L8–L8](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/terrain.md#L8-L8) · relation: `supports`.

Recorded upstream sources: [nac-a11](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11).

#### a11-terrain-sampling-evidence-2

[docs/model-guide.html:L70–L70](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/docs/model-guide.html#L70-L70) · relation: `qualifies`.

Recorded upstream sources: [nac-a11](https://data.lroc.im-ldi.com/lroc/view_rdr/NAC_DTM_APOLLO11).
