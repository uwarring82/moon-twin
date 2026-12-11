# Moon Twin

Moon Twin collects the measurements, mission records and physical models needed to build a virtual replica of Earth’s Moon in its Solar System setting. The first release includes a globe you can sample offline, two measured terrain grids at Tranquility Base, a Solar System reference epoch and an atlas that opens on the Moon in NASA’s Eyes.

![Measured global lunar relief from LOLA beside the LROC stereo terrain at Tranquility Base. The white cross marks Eagle.](docs/terrain.png)

## Explore

| To explore | Start here |
| --- | --- |
| The Moon in NASA’s 3D Solar System, the Artemis I flyby and Moon Trek | Open [atlas.html](atlas.html) in a browser from your local checkout. [Open the Moon directly in NASA’s Eyes](https://eyes.nasa.gov/apps/solar-system/#/earth/moons/moon) |
| The Moon’s origin, interior, rocks, regolith, exosphere, dust, water and radiation | [Science and data categories](docs/science.md) · [49 source records](data/sources.tsv) · [Physical parameters and constraints](data/body.json) |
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
python3 tools/check.py
```

At the Apollo 11 coordinates, the coarse globe gives a height about 1,922 m below the LOLA sphere. Eight metres east and eight metres south of Eagle, the close survey gives a height 0.78 m below its own origin. The separate output fields identify the datum used by each query. The environment example uses 14 March 2025, when the Sun and Earth appear only about 0.316° apart from the Moon’s centre. [Terrain conventions](docs/terrain.md) · [Eclipse example](docs/solar-system.md)

For a local web address, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository and open [the atlas](http://127.0.0.1:8000/atlas.html). The hosted NASA viewers use an internet connection.

## Scope and provenance

The global map is the original LOLA LDEM_4 grid at 0.25° spacing. Two higher-resolution grids and fourteen mission identifiers trace to the Classic Space project. The programme dossiers preserve a dated snapshot from the supplied Moonshots archive. Each scientific catalogue row identifies its publisher, evidence type, coverage and limitations. The source observations retain their own credits and terms. [Terrain provenance](docs/terrain.md) · [Mission provenance](docs/missions.md)

Terrain sampling, central gravity, escape speed and the stored eclipse geometry run today. GRAIL gravity harmonics, regolith contact mechanics, time-varying thermal and exosphere models, and continuous ephemerides have source products identified for future implementation. The mission catalogues retain unknown locations and historical uncertainty. [Science layers](docs/science.md) · [Research record](docs/research.md)
