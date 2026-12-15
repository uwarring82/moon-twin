# Moon Twin roadmap

**15 December 2026 · general guidance · draft for team and owner review**

## Purpose and status

Moon Twin should develop into an evidence-based representation of the Moon across
missions, places and epochs, with testable environmental predictions and explicit
interfaces to technical and cultural knowledge.

This roadmap records the three directions agreed in the owner's discussion:

| Axis | Aim | First demonstration |
| --- | --- | --- |
| I. International reconstruction | Extract a transferable playbook from Apollo 11 and apply it beyond one national programme. | Apollo 11 and one international mission use the same documented reconstruction and evidence process. |
| II. Observations and prediction | Connect suitable observations to environmental models, then establish measured predictive skill. | One reproducible observation-to-model comparison and one prospectively recorded prediction experiment. |
| III. Technical and cultural neighborhood | Interface with complementary knowledge domains that have their own sources, methods and custodians. | One technical and one cultural connection resolve to evidence from the same Moon Twin entity or event. |

**Scientific transparency, FAIR provenance, uncertainty, accessibility, rights,
reproducibility and human/LLM knowledge access apply to all three axes.** They are
shared requirements, rather than a fourth workstream or a substitute third axis.

The direction comes from the owner. Milestones, acceptance criteria, pilot choices
and sequencing below are proposals for implementation planning. This document
starts no data collection, recurring service, mission reconstruction or external
collaboration. Dates and staffing should be attached when a bounded contribution
is accepted; no calendar commitments are implied.

### Relationship to existing work

Use this living roadmap for priorities, the [scientific issue #1](https://github.com/uwarring82/moon-twin/issues/1)
for physical implementation, the [validation plan](../data/validation/plan.json)
for quantities and checks, and [issues #11](https://github.com/uwarring82/moon-twin/issues/11),
[#13](https://github.com/uwarring82/moon-twin/issues/13) and
[#14](https://github.com/uwarring82/moon-twin/issues/14) for knowledge access and
the cultural/technical neighborhood. Keep one maintained record for each claim,
source, model assumption and acceptance protocol.

The [15 December assessment](reviews/2026-12-15-consolidated-assessment.md) remains
a dated review of an earlier checkpoint. The later strategic discussion changes
its proposed sequence: **an early second-mission transfer test should proceed
alongside continued Apollo 11 validation**, rather than waiting for exhaustive
fidelity or completion of all environmental models. Apollo 11 is the reference
implementation; its calibration and registration remain open scientific work.

Repository preparation for this roadmap includes main
[b5c4194](https://github.com/uwarring82/moon-twin/commit/b5c419413a41c892c7a8ab84748696b8be1cd97d),
including [PR #40](https://github.com/uwarring82/moon-twin/pull/40). Its
[performance handoff](handoffs/2026-12-14-phone-frame-time.md) reports a phone-sized
stand-in, with a real-device trial still pending. Consult current main and active
PRs before scheduling work; the ongoing implementation team should finish bounded
contributions without a competing reconstruction effort.

## I. A reconstruction playbook that transfers

### Outcome

A new mission should be introduced primarily through documented evidence,
configuration and adapters, with every necessary engine change explained. The
first transfer should involve a programme other than Apollo. This tests whether
the software and scientific method generalize across different archives,
languages, instruments, mission types and levels of documentation.

### Minimum playbook

| Step | Required record | Acceptance question |
| --- | --- | --- |
| Define the site and mission | Stable mission/site/object IDs; celestial body; coordinate frame, datum, units, footprint and temporal conventions. | Can a reader locate the evidence and reproduce the transforms without assuming Eagle's position? |
| Inventory evidence and rights | Native sources, product versions, exact locators, hashes where retained, language/translation provenance, redistribution terms and gaps. | Is each factual construction traceable, and is unavailable evidence represented honestly? |
| Build a time-dependent state | Events and intervals for presence, pose, operation and condition; distinguish event, observation, publication and knowledge dates. | Do rewind, jumps and unknown boundaries behave consistently without invented deployment times? |
| Reconstruct terrain and objects | Measured terrain resolution, engineering constraints, registration choices, imagery dates and separately labelled illustrative detail. | Is apparent detail distinguished from supported spatial accuracy? |
| Compare predictions with evidence | Observation operator, camera/geometry calibration, fit and held-out data, residuals, uncertainty and applicability. | Can the claim fail on independent evidence, and are failures retained? |
| Provide access and publish | Explorer plus useful static/2D routes, original-source links, machine-readable evidence, versioned checks and rights record. | Can visitors and software inspect support even when 3D rendering or a remote archive is unavailable? |

Start by documenting what the existing Apollo 11 implementation actually does.
Mark reusable components and explicit exceptions. In particular, audit
[mission history](../explorer/history.mjs),
[observer/ephemeris coupling](../explorer/ephemeris.mjs),
[artifact state](../data/missions/artifacts.json) and
[site mapping](../data/sites/apollo11/site.json) for Apollo-specific assumptions.
Extract only the interfaces required by an actual second case; avoid designing a
universal mission framework before encountering its constraints.

### Choose one international transfer pilot

Candidate families include Luna/Lunokhod, Chang'e/Yutu, Chandrayaan and SLIM.
No mission is selected by this roadmap. A short feasibility
matrix should assess primary evidence, reuse rights, stable location/time
references, useful scientific contrasts, translation needs, validation
opportunities and the effort needed for a small complete example.

Possible tests include a robotic traverse, a different illumination regime,
far-side communications context, an unusual vehicle attitude or sparse historical
records. Choose a contrast that exposes an Apollo-specific assumption. A programme
with fewer accessible data may support a partial evidence-first entry; it does not
need to imitate Apollo's visual completeness.

Primary discovery routes include [ISRO's Chandrayaan-3 release notice](https://www.isro.gov.in/Release_of_Chandrayaan-3_science_data_to_the_Scientific_Community.html),
[JAXA DARTS/SLIM](https://darts.isas.jaxa.jp/en/missions/slim) and the
[Chinese lunar data portal](https://moon.bao.ac.cn/Moon/index/index.html).
These entry pages were checked on 15 December 2026; product coverage, exact files,
access conditions, translations and redistribution still require a mission-level
assessment. An accessible archive is not a blanket reuse licence.

**Transfer milestone:** publish one Apollo 11 playbook and one bounded international
mission package using it. Demonstrate common loading, chronology and evidence
interfaces; preserve Apollo regressions; report added adapters, engine exceptions,
transfer effort and unsupported features. Revise the playbook from this result.
Do not require every mission to supply the same instruments or evidence density.

## II. From observations to environmental predictions

### Outcome and vocabulary

Additional sources should answer a specified model question. Progress is measured
by reproducible comparisons, useful predictive skill and disclosed limitations,
not the number of feeds displayed.

| Term | Required interpretation |
| --- | --- |
| Observation | Instrument/product value at an acquisition time and sampling location, with quality and revision information. |
| Nowcast | Estimate of the present state with explicit input age, coverage and uncertainty. |
| Hindcast | Prediction for a historical target under a declared information cutoff; use of later reprocessed data must be disclosed. |
| Forecast | Prediction issued before its future validity time, using information available at issuance. |
| External forecast | A model product whose issue time, horizon and ancestry are retained; it is an input or comparator, not verifying measurement. |
| Geometry prediction | Predicted ephemerides, illumination or shadows with their own frame/terrain limits; success here does not establish thermal or plasma forecast skill. |

The [observation-stream infrastructure](observation-streams.md) already retains
NOAA upstream context, a bounded ARTEMIS replay, native quality, source identity,
age and outage behavior. Build on that infrastructure and its
[stream register](../data/environment/streams.json). The
[NOAA RTSW directory](https://services.swpc.noaa.gov/json/rtsw/) was reachable on
the roadmap date; continued availability, cadence and latency must be monitored
and recorded, not assumed from that check. Science archives such as
[Diviner RDR](https://pds-geosciences.wustl.edu/missions/lro/diviner.htm) can support
validation even when their release latency prevents use as live inputs.

Near-Earth upstream measurements require a defined propagation and regime model
to constrain conditions near the Moon. Use spacecraft positions, timing and
travel-time uncertainty, and distinguish upstream, magnetotail and lunar-wake
conditions. A measurement at a spacecraft is not a surface measurement at a
landing site. Assimilation or state estimation should be introduced only after
defining the observation operator and its uncertainties.

### Evidence gates

| Gate | Deliverable | Advance when |
| --- | --- | --- |
| O1. Source feasibility | One source selected for a defined observable; product identity, frame/units, cadence, quality, latency, coverage, revision and rights record. | A retained capture replays offline and missing, stale, flagged, changed-source and revised records are handled explicitly. |
| O2. Model comparison | An observation operator maps the model to the instrument's location, footprint, channel and acquisition time; a simple relevant baseline. | Quantities and conventions match, and numerical checks are distinguished from physical agreement. |
| O3. Held-out hindcast | Frozen calibration/evaluation intervals, horizons, model settings, baselines, scoring and failure rules. | All results on a temporal/event holdout are reported; operational realism is claimed only where information availability at issue time is established. |
| O4. Experimental prospective forecasts | Durable predictions and input manifests published as issued, before target time and verification data. | Publication receipts, input cutoffs, model identity, uncertainty status and every issued/withheld/failed attempt are retained. |
| O5. Demonstrated forecasting scope | Comparison with later observations, including a same-information baseline and performance by lead time, site and regime. | Predeclared evidence supports a stated domain of use; errors, coverage, failures and unsupported regimes are visible. |

Use acquisition, provider availability/revision, retrieval, forecast issue and
validity times separately. Retain the data vintage actually available at issuance.
A local Git timestamp or hash alone does not establish prospective publication.
Verification observations must remain independent of fitting or assimilation for
the target being scored. Retain original predictions when verification products
are later revised; report both original and revised scoring where relevant.

The forecast record should identify target quantity/unit/location/frame, lead
time, input cutoff and hashes, transformations, model/configuration version,
predictive uncertainty or an explicit absence reason, verification product,
baseline, scoring rule and outcome status. Point-error metrics, interval coverage
or probabilistic scores should fit the observable and sample. Account for temporal
correlation and observation/representation error; count independent events as well
as samples. Report operational coverage so selective non-issuance cannot inflate
apparent skill.

### First bounded work

**Proposed first physical pilot:** one site/patch and a limited Diviner thermal
record, with channel/footprint matching and separate calibration and evaluation
periods. Define the baseline and compare predicted radiance or compatible
brightness temperature. This follows the existing
[validation plan](../data/validation/plan.json) and does not imply the current
illustrative thermal model is already calibrated.

**Alongside it:** prepare one operational-source feasibility record for the next
observation needed by an environmental model. This keeps the real-time objective
active while the thermal pilot establishes a defensible comparison. A thermal
hindcast driven by predictable illumination alone does not demonstrate benefit
from a live solar-wind feed. If the next pilot targets space weather, begin with a
specified near-Moon spacecraft observable and matched trajectories before claims
about surface charging, dust or radiation.

The present [service check workflow](../.github/workflows/observations.yml) has
short-lived artifacts. Prospective forecasts require durable retention and a
publication record, with a bounded storage policy and named operational owner.
Forecast horizon, cadence, service costs and quantitative thresholds are decisions
for a pilot protocol; no unattended service is scheduled by this roadmap.

## III. A technical and cultural neighborhood

### Outcome and boundaries

Moon Twin should connect to neighboring bodies of knowledge while preserving
their disciplinary methods and responsibility for claims. Begin with logical
interfaces. Separate repositories or services are warranted when they have a
distinct curator, data model, maintenance lifecycle, sources and an actual
consumer; federation does not require an immediate repository split.

| Domain | Authority and relationship to Moon Twin |
| --- | --- |
| Moon Twin physical/historical core | Site state, observations, modeled quantities, reconstruction evidence and the instrument provenance needed to reproduce them. |
| Technical neighbor, [#14](https://github.com/uwarring82/moon-twin/issues/14) | Devices, methods, standards and dated capabilities; engineering lineages, constraints and evidence for what technology enabled. |
| Cultural neighbor, [#13](https://github.com/uwarring82/moon-twin/issues/13) | Names, calendars, works, traditions and interpretations, with language, community, attribution, date, sources and rights. |
| Shared discovery, [#11](https://github.com/uwarring82/moon-twin/issues/11) | Stable links and evidence bundles for visitors and software; domain owners retain authority over their records. |

Instrument provenance and the engineering constraints needed for reconstruction
stay in the core evidence chain. A technical neighbor can connect those records
to a wider capability history. Cultural records show that a representation or
interpretation exists; influence on science or technology is a separate historical
claim requiring evidence and alternatives. Do not assign numerical physical
error bars to cultural meaning or treat mythology as a failed physical model.

Record traditions, languages, coverage and translation provenance. Permit multiple
attributed interpretations and disagreements without collapsing them into a
single confidence score. Apply the community-authorized-source limits already
proposed in #13 for Indigenous or sacred knowledge. Prefer metadata and links
where content reuse is unresolved; define curatorial inclusion and review before
expanding a catalogue.

### Minimum interface to test

A versioned record/link contract should carry stable entity and relationship IDs,
relation type and direction, domain owner, source and exact locator, version,
rights/attribution, temporal applicability and spatial reference where meaningful.
Preserve unknown values and domain-appropriate assessment, conflicts and update
policy. Preserve event time, when a source became available, and when the system
learned it; these support both historical knowledge views and prediction audits.

Each relation needs an accountable curator. The effect-side ownership proposed
in #14 is a candidate rule to test, not a settled cross-repository policy. A path
of links through culture, technology and the physical Moon does not by itself
prove a causal feedback loop.

Use the existing knowledge/discovery infrastructure with a reviewed vocabulary
extension or linked schema. A link must resolve to a pinned record with its
qualifications; a missing neighbor must leave the core usable. Historical replay
should respect the existence date of the representation. A later interpretation
may be offered separately and clearly dated. Nothing becomes scene geometry or a
physical-model input merely because a contextual record links to it.

**Neighborhood milestone:** two small examples, one technical and one cultural,
connected through an existing object, site or event. A reflector's measurement
lineage or a sourced place-name record are candidate examples, not curated facts
introduced here. Demonstrate traceable navigation, version pinning, rights,
conflicting/unknown applicability and graceful behavior when the neighbor is
unavailable. Include a human curatorial review and one small audience check before
a wider collection. Repository split and final interface ownership remain owner
and curator decisions.

## Shared scientific and publication requirements

- Preserve the distinction between measured, computed, reconstructed, illustrative,
  stale and unavailable. A software pass or related-model agreement is not a
  physical accuracy estimate. Apply [AGENTS.md](../AGENTS.md) to actual future
  parameter/principle changes and maintain source, scope, units and checks.
- Retain native evidence, immutable benchmark histories, calibration/holdout roles
  and failed comparisons. Extend the existing registers and validation plan;
  avoid a parallel catalogue of authoritative claims.
- Respect the [reuse record](reuse.html) and [FAIR release process](fair.md).
  General licences, rights clearance, DOI registration, preservation and new
  external services remain explicit owner decisions. Public availability alone
  establishes neither redistribution rights nor measurement quality.
- Keep no-WebGL/static access, keyboard/touch use, real-device performance and
  source-linked explanations in acceptance criteria. Account for uneven archival
  coverage and languages when assessing international accessibility.
- Knowledge access is shared infrastructure. Preserve the frozen retrieval
  findings and the [human-review](../evals/human-review-v1/README.md) and
  [sealed-sample protocols](../evals/sealed-sample-v1/README.md). Neither strategic
  alignment nor an agent review fills required human roles or authorizes tuning
  on exposed evaluation questions. Forecast verification uses its own protocol.

## Milestones and the next review

Milestones are ordered by dependencies, with bounded parallel work where useful.
They express deliverables rather than a promise to complete every layer together.

| Milestone | Evidence expected at review |
| --- | --- |
| M0. Consolidate the current increment | Existing team contributions reviewed in scope; current main, open PRs and limits reconciled; one owner for each proposed next deliverable. |
| M1. Extract and specify | Apollo 11 playbook v0.1; mission/source feasibility matrix; O1/O2 verification contract; technical/cultural interface sketch and examples. |
| M2. Test transfer and comparison | One bounded international mission through the playbook; one held-out environmental comparison; two linked neighborhood examples; report what failed or required special cases. |
| M3. Establish prospective evidence | Experimental forecasts archived and later scored; second-site corrections fed into the playbook; contextual links tested with users and curators. |
| M4. Prepare a scoped research release | Supported domains and uncertainty documented; source/rights clearance, reproducible snapshot and complete CI; owner-approved version and archival decisions. |

**The next independent review should ask:** what transferred beyond Apollo 11;
what observations could falsify a particular environmental prediction; what
technical/cultural connections preserve sources and perspectives; and what evidence
supports the remaining claims? A well-recorded negative result or justified source
infeasibility is progress. Repeated Apollo-only visual refinements are useful when
they remove a demonstrated limitation or yield a reusable method; they should not
become an indefinite prerequisite for international coverage.

## Mapping the earlier seven work packages

| Earlier package | Strategic home and existing tracker |
| --- | --- |
| WP1. Governance and release | Shared requirements; #1 release/validation gates, with dependencies in #13/#14. |
| WP2. Astronomical accuracy | Axes I/II; #1 frames, observer geometry and existing benchmarks. |
| WP3. Quantitative reconstruction | Axis I; #1 photographic/site validation and the mission playbook. |
| WP4. Empirical surface physics | Axis II; #1 observation operators and validation plan, extended prospectively after gates. |
| WP5. Visitor experience | Shared across axes; #1 evidence visibility/performance and the completed #9 access work as precedent. |
| WP6. Knowledge access | Shared across axes; #11, preserving its human evaluation gates. |
| WP7. Companion observatories | Axis III; #13 cultural and #14 technical, with #11 interoperability. |

No duplicate umbrella issues are required. For each accepted contribution, link
one bounded issue/PR to its existing tracker, milestone, evidence, completion
criterion and limitations. Update this roadmap when an owner decision or transfer
result changes the direction; preserve dated review and benchmark records.

## Decisions deliberately left open

The first international mission, the forecast target and horizon, source/service
budget and retention, final neighbor vocabulary and custodians, repository
boundaries, licences, DOI and staffing remain to be decided. The proposed Diviner
pilot and milestone sequence are recommendations, not claims of achieved skill or
approved operational commitments. This guidance adapts the discussion into a
reviewable course while the implementation team continues its current work.
