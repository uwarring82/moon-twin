# Moon Twin handoff · 13 December 2026

**14 December 2026:** work on photograph-matched realism and original sources continues from [docs/handoffs/2026-12-14-resume.md](docs/handoffs/2026-12-14-resume.md).

[Public visitor site](https://uwarring82.github.io/moon-twin/) · [Surface explorer](https://uwarring82.github.io/moon-twin/surface.html) · [Sky atlas](https://uwarring82.github.io/moon-twin/atlas.html) · [CI and deployment](https://github.com/uwarring82/moon-twin/actions/workflows/publish.yml)

## Strategic guidance · 15 December 2026

Start planning with the [three-axis roadmap](docs/roadmap.md): transfer the Apollo 11
playbook to international missions, develop observation-based environmental prediction,
and interface with technical/cultural neighbors. It maps the seven proposed work
packages to existing issues #1, #11, #13 and #14. Its early second-mission transfer test
updates the sequencing proposed in the [dated consolidated review](docs/reviews/2026-12-15-consolidated-assessment.md);
that review and earlier handoffs remain historical checkpoints. Verify current main
and open work before proceeding; mission choice, forecasts, new services and neighbor
repository boundaries require the roadmap's evidence and decisions.

## Detailed lunar soil

The [soil-detail handoff](docs/handoffs/2026-12-13-soil-detail.md) records
`feat/detailed-lunar-soil`, starting at merged main `97516ee`, with rendering
checkpoint `0b9b9f3`. The [latest visual comparison](docs/visual-fidelity.html#surface-v3)
shows the new walking-height and close detail: four filtered shading scales
and sparse, partly embedded small fragments. Their positions remain fixed in
world coordinates, with bounded instancing and pixel/distance filtering.
The [model record](data/models/surface-detail-v3.json) separates primary closeup
evidence from illustrative amplitudes, abundance and finish. Survey heights,
soil mechanics, dust mass and artifact geometry/history remain unchanged.
The dated handoff identifies the exact captured source; final review, CI and
publication receipts belong to the PR for that branch. Publication integration
includes PR #23's artifact inspection from `16609b8`, preserving both histories;
`02f212b` records the combined source before refreshing generated provenance.
The dated handoff maps reviewed local commits to tree-identical published commits.

## Direct artifact inspection

The explorer now offers six isolated, rotatable reference views: the Hasselblad
lunar camera, TV camera/tripod, laser reflector, PSEP, flag and Eagle descent
stage. [Open the Hasselblad](https://uwarring82.github.io/moon-twin/surface.html?mode=replay&time=1969-07-21T18:00:00Z&artifact=hasselblad).
The camera is a schematic body/lens reference without the returned film magazine;
its final location, physical scale and discard pose remain unresolved. Mapped
objects retain a separate visit-location action and all historical visibility
rules. The [dated handoff](docs/handoffs/2026-12-13-artifact-inspection.md)
records scope, independent review, preserved evidence and verification.

## Second surface and reflector fidelity pass

The [new dated handoff](docs/handoffs/2026-12-13-visual-fidelity-v2.md) records
`feat/surface-reflector-fidelity-v2`, starting at `fb883a5`, with final rendering
source checkpoint `8ff3cea`. The [comparison guide](docs/visual-fidelity.html)
shows less regular close soil texture and the reflector's separate open mouths,
recessed optical proxies and covered structure. The adopted texture scale,
physical transport, optical-center layout, mapped location and attitude remain.
Source web depth about 101.6 mm and spacing 88.9 mm remain explicitly unapplied;
the 60 mm working depth is an illustrative partial-construction choice.

The live reflector now uses verification contract 2.0.0. Original B008 and the
previous complete v1 correspondence reproduce from authenticated historical
sources; live v2 has separate construction and invariant checks. Archived
reproduction does not validate revised geometry. Frozen retrieval and human
preparation remain intact. The dated handoff records the independent completion
review and the corrected visitor-documentation links. [PR #22](https://github.com/uwarring82/moon-twin/pull/22)
holds the commit-pinned final review, complete workflow, history-preserving
integration and live publication receipt.

## First surface and artifact fidelity pass — historical checkpoint

[PR #21](https://github.com/uwarring82/moon-twin/pull/21) introduced the finer
surface material, smaller representative dust glyphs and engineering-based
TV/PSEP detail. Its [dated handoff](docs/handoffs/2026-12-13-visual-fidelity.md)
and six original comparison images remain unchanged historical records. That
first pass preserved the reflector, flag, mapped locations and history rules.
Its live-reflector equality statement described v1 at that checkpoint; the
second-pass contract above explicitly supersedes equality of current geometry
while preserving the full historical correspondence.

The first pass refreshed current knowledge provenance while retaining all 21
claims' scientific/search fields and preserving PR #19's preparation. Its
publication is complete. These earlier records do not claim new photographic
calibration, human judgments or retrieval optimization.

## Independently reviewed human-review preparation

[PR #19](https://github.com/uwarring82/moon-twin/pull/19) was independently
reviewed with no blocking finding and merged with history preserved at
`19ba2b443e23e3d1dc1703e2b1df2927f4e0d7a0`.
The [dated review and integration handoff](docs/handoffs/2026-12-13-human-adjudication-review.md)
records packet fidelity, prospective-protocol and commitment findings, exact
reviewed/merged identities and CI/publication evidence. This is agent review
of preparation; actual human adjudication, visitor collection and both
prospective freezes remain pending. The frozen v1 findings and PR #20's
reflector audit are preserved. #1/#11's unresolved objectives remain open.

## Human adjudication and sealed-sample preparation

The [human review packet](evals/human-review-v1/README.md) provides separate
28-case production and four-case fictional worksheets, with original agent
expectations and pending human decisions. The [prospective protocol](evals/sealed-sample-v1/README.md)
prepares 14 visitor-authored questions held privately by a human custodian;
only blank templates, schemas and fictional commitment tests are present.
No human review or fresh sample has been claimed. The original lexical baseline,
18 development fixtures and all frozen v1 materials remain unchanged.
The [dated preparation handoff](docs/handoffs/2026-12-13-human-adjudication-sealed-sample.md)
records validation, publication identities and the remaining human actions.
[PR #19](https://github.com/uwarring82/moon-twin/pull/19) was independently reviewed
and merged at `19ba2b443e23e3d1dc1703e2b1df2927f4e0d7a0`. The visual revision preserves
its worksheets and sealed-sample preparation and reproduces the worksheets from
their original frozen corpus. #1/#11 remain open.

## Independently reviewed Apollo 11 reflector audit

[PR #20](https://github.com/uwarring82/moon-twin/pull/20) was independently
reviewed with no blocking finding and merged with history preserved at
`60344ab09a68e0bef83244cba04522d750923fd6`.
The [dated review and integration handoff](docs/handoffs/2026-12-13-apollo11-lrrr-review.md)
records exact reviewed/merged identities, source and implementation findings,
CI/publication evidence and the historical checker's future-skip limitation.
Production geometry, B008 and frozen retrieval inputs remain unchanged.
PR #19 was separate at that audit checkpoint; #1/#11's unresolved objectives remain open.

## Apollo 11 reflector parameter/source audit

The [dated audit handoff](docs/handoffs/2026-12-13-apollo11-lrrr-audit.md)
records one bounded contribution for issue #1 on
`audit/apollo11-lrrr-parameters`, published as
[PR #20](https://github.com/uwarring82/moon-twin/pull/20).
The [readable explanation](docs/apollo11-lrrr-parameter-audit.md) and
[parameter mapping](data/engineering/apollo11/lrrr-parameter-audit.json) connect
the actual constructor/B008 extractor to reinspected engineering definitions.
Finished dimensions, pitch, margins and physical entrance-plane datums remain
unknown where the evidence does not establish them. Production geometry, B008
and retrieval inputs are unchanged. PR #19 remained separate; no merge or
geometry fitting was part of that authoring checkpoint. Exact publication/CI references
and the single later hypothesis are in the dated handoff.

## Retrieval validation checkpoint

The [independent retrieval review](docs/handoffs/2026-12-13-retrieval-review.md)
found no blocking defect at `44e91faca1e6c50c80feab80b4538896e30ad2ae` and
reproduced all 32 complete CLI responses. It records checked alternatives,
denominators, Git authentication limits and the next step of human review and a
fresh sealed sample. [PR #18](https://github.com/uwarring82/moon-twin/pull/18)
records the final documentation head, fresh CI and merge status. No tuning or
new sample was introduced; #1/#11's unresolved objectives remain open.

The [retrieval-validation handoff](docs/handoffs/2026-12-13-retrieval-validation.md)
and [measured report](docs/retrieval-validation.md) describe the two completed
work packages. The new work is on `eval/knowledge-retrieval-v1`; its immutable
pre-execution freeze is `ae96b190250e991e8b754f12482ceffafae3254e`.
All 18 development fixtures and the lexical baseline remain unchanged. The
separately adjudicated set contains 28 production and four fictional stress
questions. All 28 production queries return no-match, giving zero recall on
the 24 evidence-bearing cases; the 3/3 no-evidence no-match count does not show
scientific discrimination. The report retains undefined denominators and
separates synthetic behavior. No retrieval tuning or answer generation was added.

## Reviewed and merged visitor and knowledge integration

The visitor-access contribution from [PR #16](https://github.com/uwarring82/moon-twin/pull/16) and knowledge contribution from [PR #12](https://github.com/uwarring82/moon-twin/pull/12) merged through [PR #17](https://github.com/uwarring82/moon-twin/pull/17) at `b2650be8618e318b3e02e5a42ff0ba4233b427ed`, preserving both histories. The [fresh independent review](docs/reviews/2026-12-13-integration-review.md) records source/software verification and inherited browser evidence. The earlier [integration handoff](docs/handoffs/2026-12-13-visitor-knowledge-integration.md) remains an unchanged historical record. The merged-main [workflow passed](https://github.com/uwarring82/moon-twin/actions/runs/49120873313). #9's scoped website items are complete; scientific objectives in #1 and the broader #11 roadmap stay open.

The explorer's reading routes and dated status page open the same static claim index. All pinned evidence still matches scientific source revision `62c2a3e`; older pending-re-pin statements describe historical checkpoints. Source descriptions were corrected without changing source IDs, external URLs, physical inputs or historical boundaries. The first independent retrieval evaluation is now complete; review its failure cases and reserve a fresh sealed sample before any future tuning claim.

## Explorer evidence and access

The explorer's **Evidence & access** menu names the seven kinds of support and links their sources and limits. A static reading route remains available while the scene loads, after graphics/module failure, and with JavaScript disabled. The interactive 2D plan needs JavaScript but no WebGL; the guides, equipment history and new [state of the model](docs/model-status.html) also work without JavaScript. The latter is dated to the reviewed scientific baseline, keeping implemented capabilities, demonstrated comparisons and unresolved accuracy distinct.

The [visitor-access handoff](docs/handoffs/2026-12-13-visitor-evidence-and-access.md) records the original mobile failure, keyboard and failure-path checks, source-index/decimal fixes and remaining accessibility limits. Its integration paragraph is a dated checkpoint; use the newer integration handoff above for the combined state. No physical parameter or observational accuracy claim changes in this increment.

## Visitor documentation and recording snapshots

The current homepage and scientific/Apollo 11 guides now agree on the complete landed vehicle, the descent derivative after ascent and mapped equipment. Approximate registration, unresolved deployment times and poses, and the distinction between historical presence and operation remain explicit. All six film players identify the earlier edition beside the player. [Recording provenance](tours/recordings.json) retains the original publication revision and file hashes while declaring the exact recording time and rendering checkout unknown. Generated transcripts, cue-sheet framing and homepage notices preserve the original narration and simulated UTC. The [visitor-documentation handoff](docs/handoffs/2026-12-13-visitor-documentation.md) records verification and the remaining scope of [issue #9](https://github.com/uwarring82/moon-twin/issues/9).

## Apollo 11 engineering archives

The next reconstruction input is an [engineering source register](data/engineering/apollo11/registry.json) and [visitor guide](docs/apollo11-engineering.html). Original manufacturing drawings and mission-specific manuals are distinguished from training illustrations, later revisions and uninspected holdings. Source hashes, exact pages, candidate dimensions, inventory exclusions and unresolved conflicts are recorded without changing the model or B008 baseline. Start with the [engineering handoff](docs/handoffs/2026-12-12-apollo11-engineering.md).

## Knowledge access: claims and evidence retrieval

The first static slice provides 21 claims across six Apollo 11 entities, with
55 exact source records, a JSON-LD graph, readable entity pages and an offline
lexical query. It preserves applicability, uncertainty and limitations. Start
with the [knowledge handoff](docs/handoffs/2026-12-12-knowledge-access.md) and
[architecture](docs/knowledge-access.md); [issue #11](https://github.com/uwarring82/moon-twin/issues/11)
tracks the remaining assistant, retrieval evaluation and MCP work.

## Apollo 11 photographic diagnostic

The next measurable increment is [B008’s reflector comparison](docs/apollo11-photographic.html): retained primary NASA bytes, prospective feature roles, an explicitly amended alignment for an obscured corner, actual production-geometry projection and pixel residuals. This is a conditional same-image diagnostic with missing observations and unquantified physical uncertainty. The baseline geometry is preserved. Start with the [photographic handoff](docs/handoffs/2026-12-12-apollo11-photographic.md), [protocol](docs/apollo11-photographic-protocol.md) and [machine-readable result](benchmarks/results/2026-12-12-apollo11-photo.json).

## Apollo 11 reconstruction: complete vehicle and mapped site

The next increment adds source-constrained procedural TV camera/tripod, LRRR and PSEP geometry, plus the standing flag before ascent. It preserves unknown deployment times and later condition. The flag remains historically recorded as left behind after ascent, with pose unresolved; PSEP's dated end of response is separate from physical presence. Start with the [equipment guide](docs/apollo11-equipment.html) and [equipment handoff](docs/handoffs/2026-12-12-apollo11-equipment.md) for sources, display assumptions, regression coverage and next calibration work.

The [Apollo 11 site plan](docs/apollo11-site.html) imports eight equipment points, 453 route segments and 86 photograph stations from a pinned LROC archive. Every location can open a cyan reference cursor in the explorer. The plan is a whole-EVA spatial reference; equipment state and unknown deployment times are represented separately. TV camera, flag, PSEP and LRRR mapped positions appear in the artifact registry, with positional uncertainty still unknown.

The complete NASA lunar-module model is rendered during the landed interval, replacing the former missing ascent geometry; the earlier descent derivative remains after ascent. Native model bytes, an offline decoder, material/image preservation checks and the inherited display-registration choices are retained. Read the [reconstruction handoff](docs/handoffs/2026-12-12-apollo11-reconstruction.md) for reproduction, verification and the next photographic registration work.

## Visitor introduction and Apollo 11 entry

The welcome page explains the project’s evidence layers, observing modes and comparison process. Two rendered web guides provide deeper reading: [How Moon Twin works](docs/model-guide.html) and [Begin at Tranquility Base](docs/apollo11.html). Their technical sections open on demand, with routes into the existing assumptions, source records and research code. The main entry selects the historical state after ascent at `1969-07-21T18:00:00Z`; the complete vehicle is available at landed epochs. The [original visitor-page handoff](docs/handoffs/2026-12-12-welcome-and-apollo11.md) is a dated record of the earlier geometry and proposed reconstruction sequence, not a description of current capabilities.

## Combined scientific foundation

The combined checkout includes the FAIR/observation contribution from [PR #3](https://github.com/uwarring82/moon-twin/pull/3) and the model-observatory contribution from [PR #2](https://github.com/uwarring82/moon-twin/pull/2). Their original commits, native captures and scientific records are preserved. Start with the [combined integration handoff](docs/handoffs/2026-12-12-combined-science-integration.md) for integration decisions, verification and the next work. The wider scientific roadmap remains in [issue #1](https://github.com/uwarring82/moon-twin/issues/1).

The [combined benchmark report](benchmarks/results/2026-12-12-combined.md) records the clean executed source and verification. The earlier handoffs are historical records of each separate workstream:

- [Scientific review, FAIR provenance and observations](docs/handoffs/2026-12-12-science-fair-observations.md).
- [Lunar Model Observatory](benchmarks/HANDOFF.md).

Their statements about then-open branches and earlier test counts describe those pinned checkpoints. Use the combined handoff and current Actions status for the integrated state.

The checkout includes the surface explorer, three narrated films, scene-aligned transcripts and the science data. The atlas and explorer share UTC. The embedded NASA Eyes viewer uses the internet. Eagle’s complete vehicle appears at reconstructed touchdown; the descent derivative remains after the adopted ascent proxy. Each film preserves an earlier model snapshot with its original UTC cue sheet, camera path and timed captions; exact capture provenance remains incomplete. [Tour scripts](tours/scripts.md) · [Original review status](tours/review.md) · [Credits, citation and FAIR access](docs/reuse.html)

## Scientific implementation following issue #1

The explorer now separates **Now**, **Historical replay** and **Sandbox experiment**. NOAA's replacement RTSW endpoints provide measured upstream context, with native timestamps, quality flags, exact raw evidence and a downloadable browser evidence bundle. The fixed ARTEMIS interval replays only at matching UTC. The capture adapter preserves the last good record across failures; a separate daily service check retains temporary evidence without committing every feed update or republishing films. See [observation streams](docs/observation-streams.md).

Generated source, input and assumption catalogues, schemas and expanded RO-Crate connect the existing registers. [CITATION.cff](CITATION.cff) uses Ulrich Warring's verified ORCID and Freiburg email. [FAIR guidance](docs/fair.md) states the remaining licensing and preservation decisions. No DOI has been minted or reserved.

The joint eclipse/terrain mask is corrected, exact Horizons responses support a 5 s contact regression for the March 2025 case, and the artifact registry distinguishes touchdown, attached ascent stage and departure. Visitor marks are confined to Sandbox. Later imagery is an optional reference overlay in historical replay. The gauge now identifies modeled equivalent argon momentum flux. Thermal convergence diagnostics do not establish temperature accuracy. [Validation findings](docs/scientific-validation.md) · [Machine-readable validation plan](data/validation/plan.json)

| Available now | Where to resume |
| --- | --- |
| Global and Apollo 11 terrain, Solar System geometry, and mission and surface-event catalogues | [Project index](README.md) · [Terrain](docs/terrain.md) · [Solar System inputs](docs/solar-system.md) · [Moonshots provenance](docs/missions.md) |
| Two-hour replay of argon release from regolith, meteoroid impact ejecta and a fictional orbiting fragment | [Weather model and assumptions](docs/lunar-weather.md) · [Implementation](lunar_weather.py) |
| Crustal field map at 30 km altitude, a near-Moon ARTEMIS field time series and ephemeris, and a LADEE argon pass | [Electromagnetic research](docs/electromagnetism.md) · [Data URLs, units and checksums](data/environment/observations.json) |
| Scientific sources and WebUI GPT research history | [Source catalogue](data/sources.tsv) · [Simulation assumptions and verification](docs/assumptions.html) · [Research record](docs/research.md) |

## Reproduce the checked state

Run from the repository root. Science and FAIR checks use Python 3.9+; use Node.js 24 for the complete check suite, matching CI. The film check also uses ffprobe. The browser harness itself needs Chrome and Node.js 22+ against the running site. Pull requests run these checks and verified pushes to main deploy the site.

```sh
python3 -B tools/build_knowledge.py --check
python3 -B tools/check_knowledge.py
python3 -B tools/check_knowledge_query.py
python3 -B tools/check_retrieval_evaluation.py
python3 -B tools/check_frozen_retrieval.py
python3 -B tools/reproduce_frozen_retrieval.py
python3 -B tools/reproduce_frozen_retrieval.py --human-review
python3 -B tools/check_sealed_sample.py
python3 -B tools/check.py
python3 -B tools/check_observations.py
python3 -B tools/check_metadata.py
python3 -B tools/import_apollo11_site.py --check
python3 -B tools/check_apollo11_site.py
python3 -B tools/fetch_observations.py --check
node --test tools/check_*.mjs
python3 -B tools/check_fair.py
python3 -B tours/build_transcripts.py --check
python3 -B tools/check_publication_links.py
python3 -B tools/check_publication.py
node tools/smoke_browser.mjs http://127.0.0.1:8000/
python3 -B moon.py field 7.5 301.33
python3 -B moon.py weather --minutes 30 --outgas-flux 0 --shower-factor 1
```

The field query returns **7.5435 nT** at the selected map cell. In the weather query, warm soil releases stored argon even with fresh outgassing set to zero. The gas column is about **9.45 × 10¹³ atoms/m²** at minute 30. Its rates are illustrative. LADEE measured number density along its flight path in particles/cm³. Comparing the two requires a transport model sampled along that path.

## Next physical validation

Before coupling the measured upstream driver to lunar surface charging, import matched spacecraft trajectories and particle distributions, define transport/time-delay and wake/magnetotail assumptions, and compare independent ARTEMIS intervals with a held-out case. The bundled two-minute example has field and position data only. In parallel, retain Diviner radiances with footprint/channel metadata for a calibrated conduction model and register Apollo photographs against the artifact/terrain model. Numerical regression, independent ephemeris comparison and measured physical accuracy remain separate gates. The full scientific roadmap remains in [issue #1](https://github.com/uwarring82/moon-twin/issues/1). [Environmental evidence and sources](docs/electromagnetism.md)
