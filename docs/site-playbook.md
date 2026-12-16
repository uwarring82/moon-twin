# Adding a landing site: a playbook from Apollo 11

Draft of 2026-12-16. It writes down the path Apollo 11 took into this repository as steps that another site can follow. It does not say that any new site has passed them. The checked facts for the next three sites are in [the site table](site-candidates.md).

## Tiers

| Tier | Contents | What a reader may conclude |
| --- | --- | --- |
| T1, minimum site | stages 1 to 3 and 6, gated by stage 8 | where the lander is according to a cited source, and what the surrounding terrain product shows |
| T2, records | T1 plus stage 4 | which original records exist, under which terms |
| T3, hardware and tests | T2 plus stages 5 and 7 | what a predeclared test found, including "not tested" |

A tier is a list of what exists. It is not a quality or accuracy grade. No site-specific environment accuracy is claimed until a stage 7 case for that site has run.

## 1. Sources and rights first

- **Inputs:** the publisher's product page for every file, and the terms page of every archive.
- **Do:** write `data/sites/<site>/manifest.json` before the data is committed: URL, SHA-256, byte count, retrieval time, citation, credit, rights note and rights URL per file (pattern: [Apollo 11 manifest](../data/sites/apollo11/manifest.json)). Add the sources to `data/sources.tsv` and, for retained assets, `data/asset-provenance.tsv`. Update the [reuse page](reuse.html).
- **Downloads:** bounded, into an empty directory of their own, read with a fixed parser. No bulk archive pulls.
- **Check:** every hash and byte count matches the retained file.
- **Check:** the terms of each product cover the intended reuse, including derivatives, and the credit is present. A matching hash says nothing about permission. If it is unclear, link instead of copying.
- **Receipt:** the manifest, committed with the file.
- **Apollo 11 taught:** LROC states that products delivered through its PDS interfaces are public domain ([terms](https://lroc.im-ldi.com/about/terms)). That says nothing about other archives. Record terms per component, and stop at an archive that needs an account: the owner decides.

## 2. Terrain

- **Inputs:** an LROC NAC DTM covering the site, if one exists; otherwise SLDEM2015 or LOLA, named as such.
- **Do:** cut a regional grid and, where the source resolution supports it, a close grid; signed 16-bit little-endian, row-major from the north-west. Register each in a grid description with source file hash, spacing, height scale, datum, frame, pixel registration and valid-data mask ([terrain notes](terrain.md), [grids.json](../data/terrain/grids.json)).
- **Check:** grid size, hash, no-data count, and the height at the lander post against the source product.
- **Check:** heights at several separated posts, including edges and corners, against the source, so that a shifted or flipped grid shows, where possible against an independent product with mirrored readings as controls ([example](../tools/crosscheck_landing_sites.py)); frame, datum and pixel registration; the lander falls on valid data.
- **Receipt:** the grid entry and the script that reproduces the grid from the hashed source.
- **Tool:** `python3 tools/build_landing_site.py <site> --input <downloaded file>` reads `data/sites/<site>/source.json` (pinned size and SHA-256, projection, grid extents) and writes grids, plan and manifest; `--check` compares byte for byte. It refuses no-data samples: shrink the extent and say so, do not fill gaps. CI cannot run `--check` without the source files; [check_landing_sites.py](../tools/check_landing_sites.py) checks what is committed.
- **Apollo 11 taught:** the two local grids are copies from an earlier project, pinned to a commit. A new site should be reproducible from the public product by a script kept here. Storage quantisation is not measurement accuracy.
- **Do not** upsample a coarse product and present it as close terrain. If only SLDEM2015 exists, the site has no close grid.

## 3. Site plan

- **Inputs:** the lander position from a primary source with its stated frame; a published site shapefile or traverse map where one exists.
- **Do:** write `data/sites/<site>/site.json`, schema 1.0.0: `coordinate_system`, `registration`, `uncertainty`, `equipment`, `traverses`, `photo_stations` ([Apollo 11 plan](../data/sites/apollo11/site.json)), with an importer in the pattern of [import_apollo11_site.py](../tools/import_apollo11_site.py). Empty lists are correct where no source exists.
- **Check:** the importer reproduces `site.json` byte for byte; offline tests.
- **Check:** the lander position against the cited source, with any frame conversion written out. A reproducible import can still use the wrong convention.
- **Receipt:** the importer, its hash in the manifest, the test.
- **Check the anchor where an orthoimage shows the lander:** record a pick and its offset with `tools/register_site_ortho.py` ([Chang'e 4 record](../data/sites/change-4/registration-tie.json)). This is a consistency check against the terrain product, not an absolute validation.
- **Apollo 11 taught:** the published station and the map basemap differ by about 0.5 m, and no per-feature covariance is published. So `absolute_registration_validated` stays `false` and `position_covariance_m2` stays `null` until a benchmark says otherwise. Do not digitise a route from a figure and call it a survey ([registration notes](apollo11-registration.md)).

## 4. Originals and knowledge (T2)

- **Do:** `data/originals/<site>-*.json`, `data/knowledge/<site>.json`, rows in the [mission records](missions.md). Link rather than copy where the rights do not allow redistribution.
- **Check:** `python3 -B tools/build_knowledge.py --check`, `tools/check_knowledge.py`.

## 5. Hardware models (T3, optional)

- **Do:** audit the parameters before building anything: each dimension with source, figure and uncertainty (pattern: [LRRR parameter audit](apollo11-lrrr-parameter-audit.md)).
- **Apollo 11 taught:** a model with unsourced dimensions cannot be tested later.

## 6. Explorer

- **Do:** a marker, the site data and, where useful, a tour. Sky and time come from the shared ephemeris.
- **Check:** the browser smoke test, and a look at the page.
- **Check:** the marker sits at the listed coordinates, the source and its stated or unknown uncertainty are shown, and nothing presents coarse terrain as close terrain or approximate features as surveyed.

## 7. Benchmarks (T3)

- **Do:** declare cases in `benchmarks/cases/`, freeze fixtures, fix the holdout before any fit ([registration protocol](apollo11-live-registration-protocol.md)). Update the [assumptions register](assumptions.html) as AGENTS.md requires.
- **Before any fit, write down:** what the case can validate, why the holdout is independent of the fit data, the metric and pass threshold, and when the result is "not tested". An accuracy claim needs a passed result for that site and reaches no further than what the case measured.
- **Apollo 11 taught:** the reflector test on AS11-40-5946 ended "not tested": the array was seen nearly edge-on and the score points would have been derived from the fit points. Check that a test can fail before investing in it.

## 8. Gate

```sh
python3 -B tools/build_metadata.py
python3 -B tools/check_metadata.py
python3 -B tools/check_fair.py
python3 -B tools/check_publication_links.py
python3 -B tools/check_publication.py
node --test tools/check_*.mjs
```

- The full list is the one in [publish.yml](../.github/workflows/publish.yml), which also runs the browser smoke test.
- Regenerate metadata in the same commit that changes a source, and again after merging `main`. A stale record fails `check_metadata.py` and `check_fair.py`.
- On macOS, run with `TMPDIR` set to its resolved path (`export TMPDIR=$(cd $TMPDIR && pwd -P)`): some tests compare paths and fail on the `/var` link.
- Push and pull request only after a checked card that pins the full commit.
- The request for that card names the claimed tier, links the evidence for each stage in it, and lists what is missing or untested. Green checks alone do not show that a site has reached a tier.
