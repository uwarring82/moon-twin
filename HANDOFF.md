# Moon Twin handoff · 11 December 2026

The atlas, command-line queries and science data are on `main`. The last implementation commit is [526d5b9](https://github.com/uwarring82/moon-twin/commit/526d5b97ff40c7b059743eca9109096a408b6dfc). Open [atlas.html](atlas.html) from a checkout. Surface weather and the magnetic map work offline. The embedded NASA Eyes viewer needs internet access.

| Available now | Where to resume |
| --- | --- |
| Global and Apollo 11 terrain, Solar System geometry, and mission and surface-event catalogues | [Project index](README.md) · [Terrain](docs/terrain.md) · [Solar System inputs](docs/solar-system.md) · [Moonshots provenance](docs/missions.md) |
| Two-hour replay of argon release from regolith, meteoroid impact ejecta and a fictional orbiting fragment | [Weather model and assumptions](docs/lunar-weather.md) · [Implementation](lunar_weather.py) |
| Crustal field map at 30 km altitude, a near-Moon ARTEMIS field time series and ephemeris, and a LADEE argon pass | [Electromagnetic research](docs/electromagnetism.md) · [Data URLs, units and checksums](data/environment/observations.json) |
| Scientific sources and WebUI GPT research history | [73 source records](data/sources.tsv) · [Research record](docs/research.md) |

## Reproduce the checked state

Run from the repository root with Python 3.9 or newer. All 12 offline checks passed on 11 December. Browser checks also covered the weather controls at desktop and mobile widths.

```sh
python3 -B tools/check.py
python3 -B moon.py field 7.5 301.33
python3 -B moon.py weather --minutes 30 --outgas-flux 0 --shower-factor 1
```

The field query returns **7.5435 nT** at the selected map cell. In the weather query, warm soil releases stored argon even with fresh outgassing set to zero. The gas column is about **9.45 × 10¹³ atoms/m²** at minute 30. Its rates are illustrative. LADEE measured number density along its flight path in particles/cm³. Comparing the two requires a transport model sampled along that path.

## Suggested next experiment

Couple terrain illumination to surface charging for one documented plasma interval. Use ARTEMIS position, particle distributions and magnetic vectors to establish the environment. Compare sunlit and shadowed surface potentials against Lunar Prospector electron measurements. The bundled two-minute ARTEMIS example has field and position data only. The source catalogue links the particle archive. Electrostatic dust lofting remains an open question near the ground. The current replay models observed impact-driven ejecta with illustrative rates. [Evidence, validation targets and data sources](docs/electromagnetism.md)
