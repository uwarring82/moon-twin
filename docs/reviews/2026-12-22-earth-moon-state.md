# Earth Twin and Moon Twin side by side · 22 December 2026

Prepared with AI assistance: Claude Sonnet 5.6, with two independent Codex reviews. States: [moon-twin `c7a1c9a`](https://github.com/uwarring82/moon-twin/commit/c7a1c9a), [earth-twin `4163cec`](https://github.com/uwarring82/earth-twin/commit/4163cec), [moon-commons `820364a`](https://github.com/uwarring82/moon-commons/commit/820364a). GitHub Actions shows success for both main commits, and Earth Twin's published `revision.txt` named the same commit (both read 22 December).

| | [Moon Twin](https://uwarring82.github.io/moon-twin/) | [Earth Twin](https://uwarring82.github.io/earth-twin/) |
| --- | --- | --- |
| Opens on | Sunlit globe at current UTC, four landing sites | Sunlit globe with clouds at current UTC, 93 faint place names |
| Behind it | Surface explorer at four sites (Apollo 11 in detail), sky atlas, visitor guide, three films, 21 cited claims | Solar, relief, water and cloud layers, field sites, irradiance lab, cloud-forecast and tide studies |
| Browser check (1366 and 390 px) | Globe, guide, atlas, surface load; one connection reset on a first phone load, clean on retry | Globe and explorer render; only errors: no favicon, one blocked cloud request |
| Download | Local server, uncompressed, counted by the browser: globe 4.4 MB, surface view 9.6 MB | One HTML file of 8.55 MB, studies included even for the entrance; 2.9 MB compressed from the live site (`curl` with gzip) |
| Tests here | Node 251/251 and link tests pass with a symlink-free `TMPDIR`; four fail on a default macOS one | Node 146/146 and `scripts/check.py` pass |
| Sourced | Measured, computed, reconstructed and illustrative content kept apart; 21 cited claims for Apollo 11 | Studies document their sources; each of the 93 place labels has one in the input file, the build drops it |
| Missing | Background for the three newer sites (PR #62 open) | Any place a visitor can choose to go to with its story; Point Nemo |
| Open work | [PR #62](https://github.com/uwarring82/moon-twin/pull/62) (site evidence, drafted by models, not yet reviewed by a person); issues #1, #11, #13, #14, #54 | No open pull requests or issues seen; five `research/*` branches, none unmerged |

## Links between them today

- Earth → Moon: the Methods panel opens Apollo 11 at the same UTC looking at Earth; README cites the Moon roadmap.
- Moon → Earth: only a code credit in `docs/live-moon.md`. No visitor link.
- moon-commons → Moon Twin: links exist. To Earth Twin: none found. Twins → moon-commons: none found. Its Trial 07 is open ([PR #18](https://github.com/uwarring82/moon-commons/pull/18)).

## What a visitor notices

- At both tested widths neither globe shows a control or hint at rest. First-time visitors were not observed.
- Moon globe: if a script module fails to load, the fallback link stays hidden (`globe.html:37`, code read).
- Earth globe: if loading the maps fails, `loading` stays set and the entrance makes no second attempt on that page (`src/entrance.js`; code read).

## Claude and Codex compared

Codex had source files only: it could not check browser behaviour or download sizes. Its source reading agrees with the table where the two overlap.
- Codex suspected the Earth phone navigation overflows (`look.css`); at 390 px I saw all three tabs in one row. Widths below that are untested.
- Codex could not judge download size; measured above.
- Checked and confirmed from Codex: the two code defects above, and the dropped label sources. Its other findings are leads, not yet checked: Earth routes such as `#relief` reset the chosen clock; contradictory no-JavaScript advice in `surface.html`; no reduced-motion handling in Earth playback.

## Point Nemo

Checked the same day against every segment of the [OpenStreetMap coastline file](https://osmdata.openstreetmap.de/data/coastlines.html) of 16 December 2026 (© OpenStreetMap contributors, ODbL), WGS 84 geodesics:

| Position | Ducie | Motu Nui | Maher Island |
| --- | --- | --- | --- |
| Often quoted 48°52.6′S 123°23.6′W | 2687.1 km | 2689.2 km | 2715.1 km |
| 49.0026°S 123.3919°W | 2701.07 km | 2701.07 km | 2701.07 km |

A search for the point farthest from all these coasts ends at the second position, 14 km south of the first. It equals the [result Hrvoje Lukatela published](https://www.lukatela.com/pointNemoRevisited/) for 2022 from OpenStreetMap data; the often quoted one is the 2002 result from the older Digital Chart of the World. Lukatela traces the difference mainly to the Antarctic coast, which is also the hardest to survey. Depth in [NOAA ETOPO 2022](https://doi.org/10.25921/fd45-gt74): about 3525 m at either position, not the often repeated 4000 m. NASA's January 2022 [transition report](https://www.nasa.gov/wp-content/uploads/2015/01/2022_iss_transition_report-final_tagged.pdf) plans to bring the space station's debris down over the region around Point Nemo; no checked count of earlier spacecraft is available.

## Limits

Screens were taken from local builds of the two main branches in headless Chrome, not on a physical phone. No screen-reader, slow-network or reduced-motion test yet. Review records, screenshots and the distance script are kept outside this repository; the distance calculation is to move into the Earth Twin Point Nemo change.
