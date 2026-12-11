# Moon Twin

Moon Twin collects the measurements, mission records and physical models needed to build a virtual replica of Earth’s Moon in its Solar System setting. Explore measured terrain, a crustal magnetic map, a Solar System reference epoch and a two-hour surface weather experiment. The atlas opens on the Moon in NASA’s Eyes.

![Measured global lunar relief from LOLA beside the LROC stereo terrain at Tranquility Base. The white cross marks Eagle.](docs/terrain.png)

[Project handoff · 11 December 2026](HANDOFF.md)

## Explore

| To explore | Start here |
| --- | --- |
| The Moon in NASA’s 3D Solar System, the Artemis I flyby and Moon Trek | Open [atlas.html](atlas.html) in a browser from your local checkout. [Open the Moon directly in NASA’s Eyes](https://eyes.nasa.gov/apps/solar-system/#/earth/moons/moon) |
| The Moon’s origin, interior, rocks, regolith, exosphere, dust, water and radiation | [Science and data categories](docs/science.md) · [Source catalogue](data/sources.tsv) · [Physical parameters and constraints](data/body.json) |
| Gas from the soil, natural impact ejecta, and human-made orbital debris | [Surface weather experiment](atlas.html#weather) · [Physics, LADEE measurements and weather priorities](docs/lunar-weather.md) |
| Surface charging, crustal magnetism, plasma, induction and radio | [Map, measurements and research findings](docs/electromagnetism.md) · [View the magnetic map](atlas.html#magnetism) |
| Terrain, gravity and vertical reference systems | [Terrain guide](docs/terrain.md) · [Grid dimensions, sources and checksums](data/terrain/grids.json) |
| The Sun, Earth, planets, eclipses, tides, solar wind and irradiance | [Solar System inputs and atlas integration](docs/solar-system.md) · [JPL state vectors](data/environment/solar-system.json) · [Observation provenance](data/environment/observations.json) |
| Mission history and the objects left on the Moon | [123 mission and payload entries](data/missions/missions.csv) · [96 surface-event records](data/missions/surface-events.csv) · [Five programme dossiers and their manifests](docs/missions.md) |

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

Terrain sampling, central gravity, eclipse geometry, the 30 km magnetic map and the local weather experiment run offline. Terrain-driven temperatures, plasma currents, spatial gas transport, GRAIL harmonics and continuous ephemerides have sources identified for implementation. The mission catalogues retain unknown locations and historical uncertainty. [Science layers](docs/science.md) · [Research record](docs/research.md)
