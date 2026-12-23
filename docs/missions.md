# Missions, hardware and surface events

Two tables answer different historical questions. The first is a discovery index of 123 missions and payloads listed by NASA, including flybys, orbiters and unsuccessful attempts. The second contains 96 entries from the NSSDCA surface catalogue, including 18 with unknown positions. A single flight can leave several objects on the Moon. The Apollo 13 S-IVB entry records a booster impact during a mission whose crew returned to Earth. [Mission index](../data/missions/missions.csv) · [Surface events](../data/missions/surface-events.csv)

## Robotic surface archives

The [illustrated guide](mission-artifacts.html) and the site explorer read the same catalogues. Each record links the local image to its source, credit, terms, byte count and hash. Spacecraft images, terrestrial replicas, instrument records and explanatory drawings are identified separately. These displays do not extend the terrain registration or reconstruct a dated rover path.

| Site | Records | Examples |
| --- | --- | --- |
| [Chang’e 4](../data/originals/change-4-artifacts.json) | 5 | Yutu-2 panorama, wheel observations and radar interpretation |
| [Chandrayaan-3](../data/originals/chandrayaan-3-artifacts.json) | 8 | Vikram, Pragyan, ChaSTE, ILSA, LIBS and the hop |
| [Luna 17](../data/originals/luna-17-artifacts.json) | 4 | Landing platform, Lunokhod replica, wheel photographs and laser return |

<!-- claims:start -->78 claims cover the three robotic sites. Language models drafted and cross-checked these summaries. Independent human review is pending.<!-- claims:end --> See the [review queue](../knowledge/review-queue.md). Read the underlying passages and the limits attached to each claim. The vehicle illustrations are qualitative, with no tier upgrade or metrological validation implied.

After editing a catalogue or its sources, update the image inventory and run `python3 -B tools/build_mission_guide.py`, `python3 -B tools/build_knowledge.py`, then `python3 -B tools/build_metadata.py`. Check with `node --test tools/check_mission_artifacts.mjs` and the publication suite.

## Using the records

- The mission index retains NASA’s reported operator, table year, activity type, broad outcome where classified, and a reference. Repeated unnamed Luna attempts have the source’s launch label. Use individual mission reports for precise dates. The source table’s arrival column mixes different milestones and contains date errors, including the year of Ranger 6’s impact. [NASA mission table](https://science.nasa.gov/moon/missions/) · [Ranger 6 mission record](https://science.nasa.gov/mission/ranger-6/)
- The surface table uses objects as its unit of record. `utc_day` is filled only for a stated calendar date. `source_date` retains qualifications such as estimated decay years. A rover position may be an observed location later in its traverse. Check the linked note before using a position in a time-dependent scene. [NSSDCA notes and references](https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_artifact_impacts.html)
- Positions use planetocentric latitude and east longitude normalized to [−180°, 180°), in the source’s DE421 mean-Earth/polar-axis system. `source_position` retains the source’s signed latitude and east-positive longitude string. Empty numeric fields identify unknown locations. A row can have a coordinate and still be disputed, as for Luna 9. Luna 25’s attribution to an imaged crater is probable. [NSSDCA catalogue](https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_artifact_impacts.html) · [NASA’s Luna 25 identification](https://www.nasa.gov/missions/lro/nasas-lro-observes-crater-likely-from-luna-25-impact/)
- Fourteen `classic_space_id` values connect the original exhibit to the new records. Use the key for the specific hardware. For example, Luna 17’s landing platform and the Lunokhod 1 rover have separate entries. For Apollo 17’s descent stage the NASA position is 20.1911° N, 30.7723° E. [Reproducible hardware mapping](../tools/import_missions.py) · [Apollo coordinates](https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_sites.html)

## The Moonshots archive

The eleven files match the supplied Git objects at commit `a66a8da6da8a37aded02d14266850e561b50eee4`. The copies preserve the upstream citations and dated forecasts. For example, the April Artemis manifest records Artemis II in flight. NASA’s later chronology records the completed lunar flyby. The archived works have a component-specific publication authorization. [Source registry](../archive/moonshots/meta/SOURCES.md) · [File hashes](../data/asset-provenance.tsv) · [Publication and reuse](reuse.html) · [NASA mission chronology](https://science.nasa.gov/moon/missions/)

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

## Compare with Earth Twin

The [six comparisons](layers.html) pair records by a question. The [pair list](layers.json) is separate from the [UTC solar links](links.json). Each entry specifies a lunar site and artifact, a Point Nemo record, an interpretive question, the limits of the comparison and its public sources. The two explorers read local copies. Only following an external link contacts the other project. The display control uses the existing lunar linear and logarithmic scales on swatches. The human vision research prototype remains separate.

To add a comparison, use a unique pair ID and existing destinations. Update both builds and check that each side lands on the partner record. Keep the measurement sources with the instruments, and attribute traditions and names to their own sources. Each comparison has its own `review_status` and two `find` entries. Give each a CSS selector and a short excerpt from the linked record. Both sites test those passages in the browser. Version 2 uses `theme` for the editorial group. Companion repositories are listed separately in [neighbours](../data/neighbours.json).

[Point Nemo routes](earth-routes.json) records the Earth Twin revision, file identity and accepted records. Set `EARTH_TWIN_DIR` to an Earth Twin checkout containing that commit and run `node --test tools/check_twin_layers.mjs`. CI fetches this revision for every pull request. A separate weekly check compares shared files and route definitions with the other project's main branch. Review any change before updating the pin.

Cross-site links open in a new tab so the source remains available for comparison. They keep `noopener noreferrer` to isolate the two windows. Close a finished comparison tab before opening another. Links directly to an exhibit defer the surface scene until the exhibit is closed.

## Standalone gallery

From a clean checkout run `python3 -B tools/build_mission_gallery.py --output ../Moon-Twin-Mission-Gallery.html`. The output contains the revision, image credits, six illustrations, 17 images, the review summaries and the Three.js licence. Source links require a connection. Add `--paired` to link directly to the sibling file `Earth-Twin-Point-Nemo.html` built in Earth Twin with `python3 scripts/build.py --paired`. Keep both files together after extraction. The script-free field guide and the full terrain explorer remain separate.
