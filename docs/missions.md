# Missions, hardware and surface events

Two tables answer different historical questions. The first is a discovery index of 123 missions and payloads listed by NASA, including flybys, orbiters and unsuccessful attempts. The second contains 96 entries from the NSSDCA surface catalogue, including 18 with unknown positions. A single flight can leave several objects on the Moon. The Apollo 13 S-IVB entry records a booster impact during a mission whose crew returned to Earth. [Mission index](../data/missions/missions.csv) · [Surface events](../data/missions/surface-events.csv)

## Using the records

- The mission index retains NASA’s reported operator, table year, activity type, broad outcome where classified, and a reference. Repeated unnamed Luna attempts have the source’s launch label. Use individual mission reports for precise dates. The source table’s arrival column mixes different milestones and contains date errors, including the year of Ranger 6’s impact. [NASA mission table](https://science.nasa.gov/moon/missions/) · [Ranger 6 mission record](https://science.nasa.gov/mission/ranger-6/)
- The surface table uses objects as its unit of record. `utc_day` is filled only for a stated calendar date. `source_date` retains qualifications such as estimated decay years. A rover position may be an observed location later in its traverse. Check the linked note before using a position in a time-dependent scene. [NSSDCA notes and references](https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_artifact_impacts.html)
- Positions use planetocentric latitude and east longitude normalized to [−180°, 180°), in the source’s DE421 mean-Earth/polar-axis system. `source_position` retains the source’s signed latitude and east-positive longitude string. Empty numeric fields identify unknown locations. A row can have a coordinate and still be disputed, as for Luna 9. Luna 25’s attribution to an imaged crater is probable. [NSSDCA catalogue](https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_artifact_impacts.html) · [NASA’s Luna 25 identification](https://www.nasa.gov/missions/lro/nasas-lro-observes-crater-likely-from-luna-25-impact/)
- Fourteen `classic_space_id` values connect the original exhibit to the new records. Use the key for the specific hardware. For example, Luna 17’s landing platform and the Lunokhod 1 rover have separate entries. For Apollo 17’s descent stage the NASA position is 20.1911° N, 30.7723° E. [Classic Space mission module](https://github.com/uwarring82/classic-space-geschenk/blob/370938b44f4b8826c98857ea555013b22a6167f3/site/moon-missions.mjs) · [Apollo coordinates](https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_sites.html)

## The Moonshots archive

These selected files were read directly from the supplied local Git archive at commit `a66a8da6da8a37aded02d14266850e561b50eee4`. Its configured GitHub origin was unavailable to the account used for this import. The copies preserve the upstream bytes and citations, including dated forecasts. For example, the April Artemis manifest records Artemis II in flight. NASA’s later chronology records the completed lunar flyby. [Source registry](../archive/moonshots/meta/SOURCES.md) · [NASA mission chronology](https://science.nasa.gov/moon/missions/)

| Programme | Historical analysis | Mission list |
| --- | --- | --- |
| Apollo | [Dossier](../archive/moonshots/apollo/DOSSIER.md) | [Manifest](../archive/moonshots/apollo/appendices/A-mission-manifest.md) |
| Artemis | [Dossier](../archive/moonshots/artemis/DOSSIER.md) | [Manifest](../archive/moonshots/artemis/appendices/A-mission-manifest.md) |
| Luna | [Dossier](../archive/moonshots/luna/DOSSIER.md) | [Manifest](../archive/moonshots/luna/appendices/A-mission-manifest.md) |
| Chang’e | [Dossier](../archive/moonshots/change/DOSSIER.md) | [Manifest](../archive/moonshots/change/appendices/A-mission-manifest.md) |
| Chandrayaan | [Dossier](../archive/moonshots/chandrayaan/DOSSIER.md) | [Manifest](../archive/moonshots/chandrayaan/appendices/A-mission-manifest.md) |

Use individual operator releases when adding science results. The curated catalogue includes India’s PRADAN release route, China’s data release directory and Japan’s DARTS archive. [ISRO](https://www.isro.gov.in/ISRO_EN/Release_of_Chandrayaan-3_science_data_to_the_Scientific_Community.html) · [CNSA](https://www.cnsa.gov.cn/n6758826/index.html) · [JAXA](https://darts.isas.jaxa.jp/en/missions/slim)

## Rebuilding the extracts

The two HTML pages were retrieved on 11 December 2026. Their SHA-256 digests were `6f02f678ac3444913317a9689516e189f53771573dc8e42bb680f59da8e85c07` (mission table) and `586aef752114a651b5a056299fdf2d850b6dfbb418580f49b6c099dfe70e705f` (surface catalogue). The source sites can change. Run the importer on saved HTML and review diffs before replacing the snapshots. This optional tool uses the Python package `beautifulsoup4`.

```sh
curl -fsSL https://science.nasa.gov/moon/missions/ -o /tmp/moon-missions.html
curl -fsSL https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_artifact_impacts.html -o /tmp/moon-sites.html
python3 tools/import_missions.py /tmp/moon-missions.html /tmp/moon-sites.html --out /tmp/moon-extract
```
