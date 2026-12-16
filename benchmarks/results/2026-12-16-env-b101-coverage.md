# B101: coverage step and forcing check against Diviner

16 December 2026, Claude Sonnet 5.5 session `moon-env2-lead-1216b`; scripts built by a Codex run (job `2026-12-16-moon-env-diag`) and checked here. No temperature was compared; B101's temperature comparison is still not declared. Pilot products are development data.

Three Diviner RDR products from [PDS volume LRODLR_1002](https://pds-geosciences.wustl.edu/missions/lro/diviner.htm), August 2023; footprint centres in a 1 degree box at Apollo 11.

| Product | Records | In box | With a brightness temperature | Local time hour |
|---|---:|---:|---:|---:|
| 202308010450 | 886,032 | 28,747 | 22,358 | 13 |
| 202308141930 | 885,843 | 28,148 | 21,892 | 0 |
| 202308280820 | 885,843 | 141 | 66 | 11 |

All in-box footprints have emission angle below 10 degrees. Quality flags (qca, qge, qmi) are counted in [the coverage file](2026-12-16-env-b101-coverage.json); their bits have not been decoded, so no quality threshold is chosen yet.

## Solar geometry
The project's solar zenith angle (dated forcing, flat ground, at each footprint centre and time) minus Diviner's `csunzen` ([full statistics](2026-12-16-env-b101-sun.json)): at most 0.0018 degrees in all 57,036 footprints. `csunzen` uses an ellipsoidal Moon, so this checks time, coordinates and the Sun direction, not local slope or horizon.

`csunazi` is not compared: its definition in the record format gives no north reference.

## Run again
`python3 -I benchmarks/environment/diviner_rdr.py <product>_rdr.zip ... --out <dir>`, then `node benchmarks/environment/compare-footprint-sun.mjs <dir>/footprints.csv`. The products are not committed; their checksums are in the coverage file.
