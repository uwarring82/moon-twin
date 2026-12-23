# Moon Twin

Moon Twin collects the measurements, mission records and physical models needed to build a virtual replica of Earth’s Moon in its Solar System setting. Explore measured terrain, a crustal magnetic map, a Solar System reference epoch and a two-hour surface weather experiment. The local atlas and surface explorer share an observing time, sky target and eclipse replay.

[View the Moon now](https://uwarring82.github.io/moon-twin/) · [Visitor guide](https://uwarring82.github.io/moon-twin/index.html) · [How Moon Twin works](https://uwarring82.github.io/moon-twin/docs/model-guide.html) · [Apollo 11 site guide](https://uwarring82.github.io/moon-twin/docs/apollo11.html) · [Guided films and transcripts](https://uwarring82.github.io/moon-twin/#tours)

## The Moon now

The [live globe](https://uwarring82.github.io/moon-twin/globe.html) opens facing Earth with lunar north up. Tap once to reveal Explorer, or rotate and pinch to inspect the illuminated terrain. The globe uses the device clock in UTC. The separate surface views retain their selected epochs. [Model, controls and reproducibility](docs/live-moon.md)

## Links to Earth Twin

The lunar globe and the landing sites link to day and night on Earth at the same instant (a model of sunlight, not an image). The shared way of writing these links is in [`docs/links.json`](docs/links.json); Moon Twin changes that file first, and Earth Twin then copies it and updates the commit it names.

## Explore four landing sites

Choose a mission on the [welcome page](https://uwarring82.github.io/moon-twin/#landing-sites) or switch with **Landing Sites** (**Sites** on phones) in the surface explorer. Each opens at its own daylight epoch. The [map and sources](https://uwarring82.github.io/moon-twin/docs/sites.html) remain readable without WebGL.

| Landing site | Available in the explorer |
| --- | --- |
| [Apollo 11](https://uwarring82.github.io/moon-twin/surface.html?site=apollo11&mode=replay&time=1969-07-21T18:00:00Z) | Walk or fly around Tranquility Base, inspect reconstructed hardware and replay historical states. |
| [Chang’e 4](https://uwarring82.github.io/moon-twin/surface.html?site=change-4) | Walk or fly over the far side in Von Kármán crater. |
| [Chandrayaan-3](https://uwarring82.github.io/moon-twin/surface.html?site=chandrayaan-3) | Walk or fly around Vikram’s mapped position on terrain surveyed before landing. |
| [Luna 17](https://uwarring82.github.io/moon-twin/surface.html?site=luna-17) | Fly over Mare Imbrium. The regional survey cannot resolve the rover or its tracks. |

The three sites beyond Apollo 11 show surveyed terrain, a cyan lander marker and a sky calculated at the selected site and UTC. Their lander positions lack independent absolute registration. Select the marker or a vehicle thumbnail to rotate and zoom the six lander and rover illustrations. **All mission records** opens 17 source-linked exhibits. The [illustrated field guide](docs/mission-artifacts.html) also works without JavaScript. The illustrations are independent of the observing clock and have no surveyed pose or common scale. Apollo 11 retains the reconstruction linked to historical states and the soil experiments.

Try [Yutu-2’s radar layers](surface.html?site=change-4&artifact=radar), [Pragyan’s sulfur spectrum](surface.html?site=chandrayaan-3&artifact=libs) and [the Lunokhod 1 reflector](surface.html?site=luna-17&artifact=reflector). Use `&artifact=rover&view=model` on any of these three site URLs to open the rover directly. For provenance and regeneration see [mission records](docs/missions.md#robotic-surface-archives).

## Development direction

The [Moon Twin roadmap](docs/roadmap.md) guides three connected directions:
a transferable reconstruction playbook for international missions; observation-driven
environmental models progressing toward tested predictions; and interfaces to technical and cultural
neighbors. Evidence, uncertainty, rights, accessibility and knowledge access underpin
all three. Milestones and pilot choices are proposals; current capabilities and their
limits remain documented below.

The welcome page introduces the evidence layers and opens into readable scientific and Apollo 11 guides, with optional technical detail. The primary [Tranquility Base entry](https://uwarring82.github.io/moon-twin/surface.html?mode=replay&time=1969-07-21T18:00:00Z) selects the historical state after ascent at 18:00 UTC on 21 July 1969, when the descent stage remained on the Moon. Modern terrain, partial historical reconstruction and illustrative surface processes are identified separately. The complete NASA lunar-module model appears during the landed interval; both vehicle states use approximate display registration. The [Apollo 11 site plan](https://uwarring82.github.io/moon-twin/docs/apollo11-site.html) adds eight mapped equipment locations, 453 route segments and 86 photograph stations, with reference-marker links into the explorer. Camera poses, detailed instrument attitudes and independent site registration remain open. A first conditional photographic comparison now reports reflector-array residuals.

The films show an **earlier model snapshot: edition 1.0, dated 11 December 2026**. [Publication revision 0b936b3](https://github.com/uwarring82/moon-twin/tree/0b936b37e4d4e24644807c0960e7271e587e02b4) preserves the originals; the exact recording time and rendering checkout are unknown. This edition predates the complete landed vehicle, mapped equipment and explicit Sandbox separation. The lower stage in post-ascent shots is appropriate for their simulated dates. The web guides describe the current model and its limitations. The 30-second tour introduces Eagle and an illustrative visitor’s bootprint. The 100-second film follows the March 2025 eclipse, and the 300-second field tour traces the science behind the scene. Original narration, captions, shot times and simulated UTC are preserved; simulated UTC is separate from the edition date and elapsed film time. [Recording provenance and original checksums](tours/recordings.json) · [Scripts](tours/scripts.md) · [Review record](tours/review.md) · [Credits and reuse](docs/reuse.html) · [Citation](CITATION.cff) · [RO-Crate metadata](ro-crate-metadata.json)

## Observations, history and FAIR evidence

**Sky & time** now offers three explicit modes. **Now** follows current UTC and refreshes public NOAA solar-wind observations while the page is open. **Historical replay** selects the bundled ARTEMIS P1 measurements only within their 14 March 2025 interval. **Sandbox experiment** keeps visitor footprints and dust separate from historical state. Each measurement retains its spacecraft, acquisition time, units and quality; stale or missing data are displayed explicitly. These spacecraft measurements are environmental context. They do not calibrate or directly drive the illustrative lunar surface gauges.

The source catalogue, assumptions, input inventory and file-level provenance have generated machine-readable exports, checked against schemas and hashes. The software citation identifies Ulrich Warring with his verified ORCID and Freiburg address. DOI registration remains a later release decision. [FAIR metadata and reuse limits](docs/fair.md) · [Data products, capture and replay](docs/observation-streams.md) · [Scientific validation and remaining gaps](docs/scientific-validation.md) · [Validation plan](data/validation/plan.json)

## Model comparisons and feedback

The [Lunar Model Observatory](benchmarks/README.md) compares the production sky model with frozen NASA/JPL Horizons outputs: 30 sky quantities at five epochs and four March 2025 eclipse contacts. It records signed residuals, numerical sensitivities, shared model ancestry and unknown uncertainty contributions. The benchmark inputs, acquisition scripts, results and clock references participate in the same FAIR inventory as the observation products. Both original reference acquisitions and the [first benchmark baseline](benchmarks/results/2026-12-12-baseline.md) remain preserved.

The production contact test enforces 5 seconds for the archived eclipse. B002 retains its predeclared historical 60-second comparison gate and reports the 5-second criterion separately. Agreement with a related ephemeris model does not establish accuracy against measured lunar conditions. The [validation plan](data/validation/plan.json) connects these comparisons to the remaining instrument-specific validation work.

## Walk on the Moon

Start the local server from the repository root with Python 3.9 or newer.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Choose among [all four sites locally](http://127.0.0.1:8000/#landing-sites) or open [the Tranquility Base explorer](http://127.0.0.1:8000/surface.html) in a browser with WebGL 2. At the default epoch you start beside Eagle at an eye height of 1.65 m. Drag to look, use **WASD** to walk, or choose **Regional overlook** for a flyover. **E / Q** change flight height. Touch controls and a clickable survey map are also available. All scene assets ship with the checkout.

**Evidence & access** in the explorer identifies surveyed terrain, reconstructed hardware, computed quantities, spacecraft observations, illustrative detail and unknowns. Its reading routes remain available if the 3D scene cannot start. The [2D site plan](docs/apollo11-site.html) needs JavaScript but no WebGL; the [scientific guide](docs/model-guide.html), [equipment history](docs/apollo11-equipment.html) and dated [state of the model](docs/model-status.html) also work without JavaScript.

The 512 m landing-site survey combines 2 m elevation posts with 0.5 m orbital imagery. The surrounding 10 km uses 62.5 m elevation posts and a 5 m orbital mosaic. The descent stage and scattered rocks are reconstructions. The sky and shadow directions follow the selected UTC epoch. [Terrain, image credits and rendering assumptions](docs/terrain.md#local-3d-explorer)

Beside **Observing time**, three modeled gauges show equivalent argon momentum flux, soil temperature and absorbed sunlight. The argon quantity assumes a stationary ballistic column; it is not an ambient pressure measurement. Open **Site controls** to see them on a phone. In **Sandbox experiment**, walk to leave bootprints, or open **Soil & exosphere** and choose **Try sandbox scuff** to inspect a depressed tread, compacted soil and loose deposits where the dust lands. Visitor marks and their ground deformation are hidden outside Sandbox. The thermal instrument follows the observing clock through day, night and eclipses. [Open the instrument](https://uwarring82.github.io/moon-twin/surface.html?soil=1) · [Simulation assumptions, primary evidence and verification](docs/assumptions.html)

### Travel in time

The [engineering archive guide](docs/apollo11-engineering.html) connects original Grumman drawings, Apollo 11 EASEP and TV manuals, mission stowage records and actual returned artifacts. Its [machine-readable register](data/engineering/apollo11/registry.json) records inspected scan hashes, exact locators, configuration limits, candidate constraints and open discrepancies. No production geometry or B008 evidence is changed by this source survey. [Engineering handoff](docs/handoffs/2026-12-12-apollo11-engineering.md)

The [Apollo 11 equipment guide](docs/apollo11-equipment.html) opens close views of the television camera/tripod, 100-element laser reflector and deployed seismometer. Their source-constrained procedural geometry uses [explicit dimension and pose evidence](data/models/apollo11-equipment/manifest.json) at the LROC-mapped anchors. Exact deployment times remain unresolved within the EVA; the meshes become visible once deployment is certain. The planted flag was left behind, probably toppled at liftoff. Its upright reconstruction is limited to the known pre-ascent interval, while later presence remains recorded with pose unresolved. The seismometer's documented cessation of response is separate from physical presence. [Technical evidence](docs/apollo11-equipment.md) · [Equipment handoff](docs/handoffs/2026-12-12-apollo11-equipment.md)

The [photographic comparison](docs/apollo11-photographic.html) is the first executable source-image diagnostic (B008). An unchanged NASA scan, manual pixel picks and production geometry yield reproducible relative array-layout residuals. Calibration uses three visible panel corners and one separate cube; 16 prospective checks retain missing observations. A pre-result protocol amendment records the obscured fourth corner. This is a same-image diagnostic with unknown physical accuracy; no geometry parameters are tuned. [Protocol](docs/apollo11-photographic-protocol.md) · [Retained result](benchmarks/results/2026-12-12-apollo11-photo.json) · [Handoff](docs/handoffs/2026-12-12-apollo11-photographic.md)

Eagle appears on the ground at **20 July 1969, 20:17:39.9 UTC**. The registry distinguishes its landed state from ascent at **21 July 1969, 17:54:00.790 UTC**, using reported engine ignition as a declared departure proxy. The complete NASA source model represents the attached ascent stage and lower vehicle during the landed interval; afterward the earlier descent derivative remains. Both use approximate display registration. Native and decoded models, transformations and limits are retained in [the model manifest](data/models/eagle/manifest.json). Historical replay disables later orbital reference photographs by default; a deliberate overlay control can display them. The terrain survey and reference map remain modern products. [Cross the recorded touchdown time](https://uwarring82.github.io/moon-twin/surface.html?time=1969-07-20T20:17:30Z&rate=1) · [Artifact registry](data/missions/artifacts.json) · [Historical evidence and implementation](docs/assumptions.html#touchdown)

Open the [local sky atlas](http://127.0.0.1:8000/atlas.html) or select **Sky & time** on the surface. Set a UTC date, run time forward or backward, or find the previous or next eclipse visible from Eagle. **Replay eclipse** keeps the selected magnification (1× by default), follows Earth across the Sun and stops two minutes after last contact. The atlas and surface links carry the selected instant, target and playback speed.

[See Earth covering the Sun on 14 March 2025](https://uwarring82.github.io/moon-twin/surface.html?time=2025-03-14T06:58:51Z&target=Sun) · [Sky model, eclipse validation and image credits](docs/solar-system.md#the-sky-from-tranquility-base)

[![Local explorer showing the Eagle descent stage, textured lunar terrain, survey map and walking controls.](docs/surface-explorer.png)](https://uwarring82.github.io/moon-twin/surface.html)

![Measured global lunar relief from LOLA beside the LROC stereo terrain at Tranquility Base. The white cross marks Eagle.](docs/terrain.png)

[Project handoff · 13 December 2026](HANDOFF.md)

## Explore

| To explore | Start here |
| --- | --- |
| Walk and fly at Tranquility Base | [Local 3D explorer](http://127.0.0.1:8000/surface.html) · [Terrain and image provenance](docs/terrain.md#local-3d-explorer) |
| Earth’s phases over Tranquility Base through 2027 | [Earth Phases 2027](https://uwarring82.github.io/earth-phases/), a separate outreach prototype that uses Moon Twin’s ephemeris (revision 475b3bd); its web calendar opens dated Earth views in the explorer · [Its code and data](https://github.com/uwarring82/earth-phases/tree/da661d35ed4e0879a577ecff02a6c386a1636a2c) |
| The Moon in NASA’s 3D Solar System, the Artemis I flyby and Moon Trek | Open [atlas.html](atlas.html) in a browser from your local checkout. [Open the Moon directly in NASA’s Eyes](https://eyes.nasa.gov/apps/solar-system/#/earth/moons/moon) |
| The Moon’s origin, interior, rocks, regolith, exosphere, dust, water and radiation | [Science and data categories](docs/science.md) · [Source catalogue](data/sources.tsv) · [Physical parameters and constraints](data/body.json) |
| Gas from the soil, natural impact ejecta, and human-made orbital debris | [Surface weather experiment](atlas.html#weather) · [Physics, LADEE measurements and weather priorities](docs/lunar-weather.md) |
| Surface charging, crustal magnetism, plasma, induction and radio | [Map, measurements and research findings](docs/electromagnetism.md) · [View the magnetic map](atlas.html#magnetism) |
| Four landing sites | [Surface explorer](https://uwarring82.github.io/moon-twin/#landing-sites) · [Site page](docs/sites.html) · [Site playbook](docs/site-playbook.md) · [Sources and limits](docs/site-candidates.md) |
| Terrain, gravity and vertical reference systems | [Terrain guide](docs/terrain.md) · [Grid dimensions, sources and checksums](data/terrain/grids.json) |
| The Sun, Earth, planets, eclipses, tides, solar wind and irradiance | [Solar System inputs and atlas integration](docs/solar-system.md) · [JPL state vectors](data/environment/solar-system.json) · [Observation provenance](data/environment/observations.json) |
| Mission history and the objects left on the Moon | [123 mission and payload entries](data/missions/missions.csv) · [96 surface-event records](data/missions/surface-events.csv) · [Five programme dossiers and their manifests](docs/missions.md) |
| Source observations and reproducible evidence | [Stream catalogue](data/environment/streams.json) · [Normalized historical replay](data/environment/replay-artemis.json) · [FAIR source index](data/metadata/sources.json) |
| Model comparisons and simulation error budget | [Lunar Model Observatory](benchmarks/README.md) · [Combined-source comparison](benchmarks/results/2026-12-12-combined.md) · [Original baseline](benchmarks/results/2026-12-12-baseline.md) |

[Human Vision Model](https://github.com/uwarring82/human-vision-model) is a separate research prototype for pupil size under steady light. It has been proposed for studying what a visitor can see at the edge of Eagle's shadow ([issue #54](https://github.com/uwarring82/moon-twin/issues/54)). Moon Twin does not use it.

## Use the data

The first [knowledge-access slice](knowledge/index.html) makes 21 Apollo 11
claims available as readable pages, JSON and a provenance graph. Each carries
exact source excerpts, applicability and limitations. The offline query
returns evidence records; it does not generate answers or infer current
measurements. See [the architecture and commands](docs/knowledge-access.md),
[snapshot manifest](knowledge/manifest.json) and
[roadmap #11](https://github.com/uwarring82/moon-twin/issues/11).

Run these commands from a checkout with Python 3.9 or newer. The reference queries and checks use only the standard library and the bundled files.

```sh
python3 moon.py surface 0.67416 23.47314
python3 moon.py local 8 -8
python3 moon.py local 1000 0 --grid regional
python3 moon.py environment
python3 moon.py field 7.5 301.33
python3 moon.py weather --minutes 30
python3 tools/check.py
python3 -B tools/check_observations.py
python3 -B tools/check_metadata.py
python3 -B tools/fetch_observations.py --check
node --test tools/check_*.mjs
python3 -B tools/check_fair.py
```

At the Apollo 11 coordinates, the coarse globe gives a height about 1,922 m below the LOLA sphere. Eight metres east and eight metres south of Eagle, the close survey gives a height 0.78 m below the Eagle reference sample used as zero in the 512 m local survey. The separate output fields identify the datum used by each query. The environment example uses 14 March 2025, when the Sun and Earth appear only about 0.316° apart from the Moon’s centre. [Terrain conventions](docs/terrain.md) · [Eclipse example](docs/solar-system.md)

For a local web address, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository and open [the atlas](http://127.0.0.1:8000/atlas.html). The hosted NASA viewers use an internet connection.

## Scope and provenance

The global map is the original LOLA LDEM_4 grid at 0.25° spacing. Two higher-resolution grids and fourteen mission identifiers trace to the Classic Space project. The programme dossiers preserve a dated snapshot from the supplied Moonshots archive. Each scientific catalogue row identifies its publisher, evidence type, coverage and limitations. The source observations retain their own credits and terms. [Terrain provenance](docs/terrain.md) · [Mission provenance](docs/missions.md)

Terrain sampling, central gravity, eclipse geometry, the 30 km magnetic map and the terrain-driven soil instrument and the local weather experiment run offline. Plasma currents, spatial gas transport, GRAIL harmonics and continuous SPICE ephemerides have sources identified for implementation. The mission catalogues retain unknown locations and historical uncertainty. [Science layers](docs/science.md) · [Research record](docs/research.md)
