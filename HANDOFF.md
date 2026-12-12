# Moon Twin handoff · 11 December 2026

## Subsequent session handoffs

- **12 December 2026 — [Lunar Model Observatory](benchmarks/HANDOFF.md):** delivered benchmarks, reproducible results, error-budget limits, PR #2/#3 integration notes and the recommended next work. This supplements the project checkpoint below.

[Public visitor site](https://uwarring82.github.io/moon-twin/) · [Surface explorer](https://uwarring82.github.io/moon-twin/surface.html) · [Sky atlas](https://uwarring82.github.io/moon-twin/atlas.html) · [CI and deployment](https://github.com/uwarring82/moon-twin/actions/workflows/publish.yml)

The checkout includes the surface explorer, three narrated films, scene-aligned transcripts and the science data. The atlas and explorer share UTC. The embedded NASA Eyes viewer uses the internet. Eagle’s descent structure appears at reconstructed touchdown. Each film has a UTC cue sheet, a reproducible camera path and timed captions. [Tour scripts](tours/scripts.md) · [Review status](tours/review.md) · [Credits, citation and FAIR access](docs/reuse.html)

| Available now | Where to resume |
| --- | --- |
| Global and Apollo 11 terrain, Solar System geometry, and mission and surface-event catalogues | [Project index](README.md) · [Terrain](docs/terrain.md) · [Solar System inputs](docs/solar-system.md) · [Moonshots provenance](docs/missions.md) |
| Two-hour replay of argon release from regolith, meteoroid impact ejecta and a fictional orbiting fragment | [Weather model and assumptions](docs/lunar-weather.md) · [Implementation](lunar_weather.py) |
| Crustal field map at 30 km altitude, a near-Moon ARTEMIS field time series and ephemeris, and a LADEE argon pass | [Electromagnetic research](docs/electromagnetism.md) · [Data URLs, units and checksums](data/environment/observations.json) |
| Scientific sources and WebUI GPT research history | [Source catalogue](data/sources.tsv) · [Simulation assumptions and verification](docs/assumptions.html) · [Research record](docs/research.md) |

## Reproduce the checked state

Run from the repository root. Science and FAIR checks use Python 3.9+ and Node.js. The film check also uses ffprobe. The browser check uses Chrome and Node.js 22+ against the running site. Pull requests run these checks and verified pushes to main deploy the site.

```sh
python3 -B tools/check.py
node --test tools/check_*.mjs
python3 -B tools/check_fair.py
python3 -B tours/build_transcripts.py --check
python3 -B tools/check_publication.py
node tools/smoke_browser.mjs http://127.0.0.1:8000/
python3 -B moon.py field 7.5 301.33
python3 -B moon.py weather --minutes 30 --outgas-flux 0 --shower-factor 1
```

The field query returns **7.5435 nT** at the selected map cell. In the weather query, warm soil releases stored argon even with fresh outgassing set to zero. The gas column is about **9.45 × 10¹³ atoms/m²** at minute 30. Its rates are illustrative. LADEE measured number density along its flight path in particles/cm³. Comparing the two requires a transport model sampled along that path.

## Suggested next experiment

Couple terrain illumination to surface charging for one documented plasma interval. Use ARTEMIS position, particle distributions and magnetic vectors to establish the environment. Compare sunlit and shadowed surface potentials against Lunar Prospector electron measurements. The bundled two-minute ARTEMIS example has field and position data only. The source catalogue links the particle archive. Electrostatic dust lofting remains an open question near the ground. The current replay models observed impact-driven ejecta with illustrative rates. [Evidence, validation targets and data sources](docs/electromagnetism.md)
