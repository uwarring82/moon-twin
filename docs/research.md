# Research record · 11 December 2026

Six sequential WebUI GPT jobs contributed to the source collection. The catalogue cites instruments, data providers and papers for scientific claims. Worker suggestions were checked against archive labels, agency documentation, accessible papers and direct data requests.

| Subtask | WebUI model | Result used in Moon Twin |
| --- | --- | --- |
| Terrain, gravity and reference frames | openai/gpt-sol | Checked the PDS global grid label, vertical reference and the distinction between mean-Earth and principal-axis frames. |
| Origin, material and surface environment | openai/gpt-6.1-sol-llmlb | Traced isotope, soil, Diviner, LADEE, GRAIL, LCROSS and CRaTER leads to publications or instrument archives. |
| Mission evidence and timing | openai/gpt-sol | Kept launch classifications, surface events, disputed locations and dated programme plans distinct. Checked the Luna 25 crater attribution against the LRO report. |
| Data categories across the Solar System | openai/gpt-sol | Grouped inputs by physical process and recorded their observing footprint, inference and limits. |
| NASA atlas reuse | openai/gpt-sol | Checked the suggested Eyes and Moon Trek routes. NASA’s museum guide documents iframe embedding. A clean browser confirmed the canonical Moon route and scene switching. |
| Solar System environment | openai/gpt-sol | Used same-epoch Horizons vectors, time conventions, OMNI and near-Moon plasma distinctions, plus TSIS-1 irradiance and meteoroid-model sources. |

## Independent checks

- Downloaded the PDS LOLA grid and original label. Compared the two smaller terrain grids and the eleven imported Moonshots files to their upstream Git objects. The included checks cover hashes, units, longitude wrap, grid registration, bounds and specific independently read pixels.
- Parsed NASA’s mission and site tables directly. The surface records retain source coordinates and uncertainty notes. Cross-checked the Eagle and Apollo 17 descent-stage positions with the separate NASA Apollo table.
- Queried Horizons ten times at the same epoch. The computed Sun–Earth angular separation from the lunar centre is consistent with NASA’s independently catalogued total eclipse. Preserved the two OMNI rows, March TSIS-1 observations and their retrieval queries.
- Tested the local atlas in Chrome, including the hosted Moon and Solar System scenes and navigation at a 390 px viewport. Retrieved Moon Trek’s WMTS capabilities and decoded the advertised level-zero imagery as a 256 × 256 JPEG.
- Checked source links on the collection date. Some journal publishers rejected automated HTTP checks on DOI landing pages. Their bibliographic records and scientific claims were cross-checked through agency archives, indexed abstracts or the publisher’s indexed text. Large external products remain linked at their providers.

[Offline checks](../tools/check.py) · [Source catalogue](../data/sources.tsv) · [Scientific coverage](science.md)

## Surface weather and electromagnetic follow-up

Five additional Open WebUI GPT reviews covered exosphere and outgassing, impact ejecta and artificial debris, weather priorities, crustal fields and induction, and charging, dust and radio. Primary instrument products and published studies support the resulting guides. The orbital field sampler preserves the PDS mask and original vector components. The gas experiment distinguishes an external supply from thermal release of previously stored argon. The dust experiment follows the measured impact mechanism. The LADEE terminator search supplies an observational limit for a possible future electrostatic scenario.

[Surface weather](lunar-weather.md) · [Electromagnetic evidence and models](electromagnetism.md) · [Observation provenance](../data/environment/observations.json)
