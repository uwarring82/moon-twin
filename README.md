# Moon Twin

Moon Twin collects the measurements, mission records and physical models needed to build a virtual replica of Earth’s Moon in its Solar System setting. Explore measured terrain, a crustal magnetic map, a Solar System reference epoch and a two-hour surface weather experiment. The local atlas and surface explorer share an observing time, sky target and eclipse replay.

[Explore Moon Twin in your browser](https://uwarring82.github.io/moon-twin/) · [Open the surface explorer](https://uwarring82.github.io/moon-twin/surface.html) · [Guided films and transcripts](https://uwarring82.github.io/moon-twin/#tours)

The 30-second tour introduces Eagle and a visitor’s bootprint. The 100-second film follows the March 2025 eclipse, and the 300-second field tour traces the science behind the scene. The English narration, captions, shot times, simulated UTC and evidence links travel with the films. [Scripts](tours/scripts.md) · [Review record](tours/review.md) · [Credits and reuse](docs/reuse.html) · [Citation](CITATION.cff) · [RO-Crate metadata](ro-crate-metadata.json)

## Walk on the Moon

Start the local server from the repository root with Python 3.9 or newer.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the Tranquility Base explorer](http://127.0.0.1:8000/surface.html) in a browser with WebGL 2. At the default epoch you start beside Eagle at an eye height of 1.65 m. Drag to look, use **WASD** to walk, or choose **Regional overlook** for a flyover. **E / Q** change flight height. Touch controls and a clickable survey map are also available. All scene assets ship with the checkout.

The 512 m landing-site survey combines 2 m elevation posts with 0.5 m orbital imagery. The surrounding 10 km uses 62.5 m elevation posts and a 5 m orbital mosaic. The descent stage and scattered rocks are reconstructions. The sky and shadow directions follow the selected UTC epoch. [Terrain, image credits and rendering assumptions](docs/terrain.md#local-3d-explorer)

Beside **Observing time**, three modeled gauges show argon-40 partial pressure, soil temperature and absorbed sunlight. Open **Site controls** to see them on a phone. Walk to leave bootprints, or open **Soil & exosphere** and choose **Scuff soil** to inspect a depressed tread, compacted soil and loose deposits where the dust lands. The instrument shows absorbed sunlight, a six-hour soil temperature trace and argon exchange at the ground beneath you. Its readings follow the observing clock through day, night and eclipses. [Open the instrument](https://uwarring82.github.io/moon-twin/surface.html?soil=1) · [Simulation assumptions, primary evidence and verification](docs/assumptions.html)

### Travel in time

Eagle appears on the ground at **20 July 1969, 20:17:39.9 UTC**. The descent stage, shadow and collision boundary follow the observing clock through touchdown in either direction. The ascent stage and powered descent are outside this reconstruction. [Watch the boundary in real time](https://uwarring82.github.io/moon-twin/surface.html?time=1969-07-20T20:17:30Z&rate=1) · [Historical evidence and implementation](docs/assumptions.html#touchdown)

Open the [local sky atlas](http://127.0.0.1:8000/atlas.html) or select **Sky & time** on the surface. Set a UTC date, run time forward or backward, or find the previous or next eclipse visible from Eagle. **Replay eclipse** keeps the selected magnification (1× by default), follows Earth across the Sun and stops two minutes after last contact. The atlas and surface links carry the selected instant, target and playback speed.

[See Earth covering the Sun on 14 March 2025](https://uwarring82.github.io/moon-twin/surface.html?time=2025-03-14T06:58:51Z&target=Sun) · [Sky model, eclipse validation and image credits](docs/solar-system.md#the-sky-from-tranquility-base)

[![Local explorer showing the Eagle descent stage, textured lunar terrain, survey map and walking controls.](docs/surface-explorer.png)](https://uwarring82.github.io/moon-twin/surface.html)

![Measured global lunar relief from LOLA beside the LROC stereo terrain at Tranquility Base. The white cross marks Eagle.](docs/terrain.png)

[Project handoff · 11 December 2026](HANDOFF.md)

## Explore

| To explore | Start here |
| --- | --- |
| Walk and fly at Tranquility Base | [Local 3D explorer](http://127.0.0.1:8000/surface.html) · [Terrain and image provenance](docs/terrain.md#local-3d-explorer) |
| The Moon in NASA’s 3D Solar System, the Artemis I flyby and Moon Trek | Open [atlas.html](atlas.html) in a browser from your local checkout. [Open the Moon directly in NASA’s Eyes](https://eyes.nasa.gov/apps/solar-system/#/earth/moons/moon) |
| The Moon’s origin, interior, rocks, regolith, exosphere, dust, water and radiation | [Science and data categories](docs/science.md) · [Source catalogue](data/sources.tsv) · [Physical parameters and constraints](data/body.json) |
| Gas from the soil, natural impact ejecta, and human-made orbital debris | [Surface weather experiment](atlas.html#weather) · [Physics, LADEE measurements and weather priorities](docs/lunar-weather.md) |
| Surface charging, crustal magnetism, plasma, induction and radio | [Map, measurements and research findings](docs/electromagnetism.md) · [View the magnetic map](atlas.html#magnetism) |
| Terrain, gravity and vertical reference systems | [Terrain guide](docs/terrain.md) · [Grid dimensions, sources and checksums](data/terrain/grids.json) |
| The Sun, Earth, planets, eclipses, tides, solar wind and irradiance | [Solar System inputs and atlas integration](docs/solar-system.md) · [JPL state vectors](data/environment/solar-system.json) · [Observation provenance](data/environment/observations.json) |
| Mission history and the objects left on the Moon | [123 mission and payload entries](data/missions/missions.csv) · [96 surface-event records](data/missions/surface-events.csv) · [Five programme dossiers and their manifests](docs/missions.md) |
| Model comparisons and simulation error budget | [Lunar Model Observatory](benchmarks/README.md) · [First reproducible JPL comparison](benchmarks/results/2026-12-12-baseline.md) |

## Use the data

Run these commands from a checkout with Python 3.9 or newer. The reference queries and checks use only the standard library and the bundled files.

```sh
python3 moon.py surface 0.67416 23.47314
python3 moon.py local 8 -8
python3 moon.py local 1000 0 --grid regional
python3 moon.py environment
python3 moon.py field 7.5 301.33
python3 moon.py weather --minutes 30
python3 tools/check.py
```

At the Apollo 11 coordinates, the coarse globe gives a height about 1,922 m below the LOLA sphere. Eight metres east and eight metres south of Eagle, the close survey gives a height 0.78 m below its own origin. The separate output fields identify the datum used by each query. The environment example uses 14 March 2025, when the Sun and Earth appear only about 0.316° apart from the Moon’s centre. [Terrain conventions](docs/terrain.md) · [Eclipse example](docs/solar-system.md)

For a local web address, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository and open [the atlas](http://127.0.0.1:8000/atlas.html). The hosted NASA viewers use an internet connection.

## Scope and provenance

The global map is the original LOLA LDEM_4 grid at 0.25° spacing. Two higher-resolution grids and fourteen mission identifiers trace to the Classic Space project. The programme dossiers preserve a dated snapshot from the supplied Moonshots archive. Each scientific catalogue row identifies its publisher, evidence type, coverage and limitations. The source observations retain their own credits and terms. [Terrain provenance](docs/terrain.md) · [Mission provenance](docs/missions.md)

Terrain sampling, central gravity, eclipse geometry, the 30 km magnetic map and the terrain-driven soil instrument and the local weather experiment run offline. Plasma currents, spatial gas transport, GRAIL harmonics and continuous SPICE ephemerides have sources identified for implementation. The mission catalogues retain unknown locations and historical uncertainty. [Science layers](docs/science.md) · [Research record](docs/research.md)
