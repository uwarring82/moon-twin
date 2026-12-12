# FAIR evidence and citation

Moon Twin's existing source catalogue, native observation labels and assumptions
register are the maintained records. Deterministic exports connect them for
software consumers. A source link, a downloaded observation, an inferred model
parameter and an independently validated result remain different kinds of evidence.

## Machine-readable entry points

| Record | Content and authority |
| --- | --- |
| [CITATION.cff](../CITATION.cff) | Software citation, maintainer name, verified ORCID, Freiburg email and affiliation. Generated from the [project record](../data/metadata/project.json). |
| [RO-Crate](../ro-crate-metadata.json) | JSON-LD graph of repository files, SHA-256 checksums, source relationships, creator and component rights. Uses RO-Crate 1.1 and explicit [SPDX checksum terms](https://spdx.org/rdf/terms/). |
| [Sources](../data/metadata/sources.json) | HTTP(S) citations found in project prose, native text labels, data registries and literal source URLs in implementation, including historical dossiers. Retains the curated IDs in [sources.tsv](../data/sources.tsv), exact URLs, occurrence locations, DOI URLs where present, and evidence status. |
| [Assumptions](../data/metadata/assumptions.json) | Section and entry IDs, maintained explanations, source links, implementation links, structured HTML parameters, and the numerical values/units/uncertainties from [body.json](../data/body.json). |
| [Input inventory](../data/metadata/inventory.json) | Every bundled scientific data file, benchmark evidence product and registered visual/software/archive asset, its bytes, SHA-256, native provenance, units where encoded, frames, times and missing metadata. |
| [JSON Schemas](../schemas/sources.schema.json) | Draft 2020-12 contracts for the [source](../schemas/sources.schema.json), [assumption](../schemas/assumptions.schema.json) and [input](../schemas/inventory.schema.json) exports. |

The exports are not independent hand-maintained copies. After changing sources,
assets, scientific inputs, assumptions or project files, run:

```sh
python3 -B tools/build_metadata.py
python3 -B tools/check_fair.py
```

The generator is offline and deterministic: identical input bytes produce
identical output bytes. It records input hashes, never substitutes today's date
for an observation or retrieval time, and leaves original scientific products
unchanged. CI detects stale exports, broken cross-references, schema violations,
missing asset provenance and changed bytes. The local schema checker supports
exactly the validation keywords used by the published contracts; these contracts
can also be validated with a full JSON Schema implementation.

### Benchmark evidence and historical results

The [model observatory](../benchmarks/README.md) shares this provenance layer.
Its frozen Horizons and IERS captures, query specifications, acquisition-script
snapshots, case definitions and saved results are included deliberately in the
distribution and typed input inventory. Horizons records retain the existing
`horizons` source identifier, returned lunar frame and solution, exact query,
UTC epochs, angular units and actual retrieval time. They are computed reference
products; the observation-only plasma/field schema does not apply to them.

The original one-minute eclipse capture and benchmark 30-second capture remain
separate byte-verified products. Matching samples establish consistency between
the acquisitions, not independent observational evidence. The capability ID
`artemis` maps to the curated source `artemis-plasma`; an available observation
adapter does not imply a completed plasma validation case.

Saved benchmark reports retain the source commit and hashes that actually
produced them. Those historical hashes are not assertions about today's source
files. Their RO-Crate relationships preserve the reference and clock lineage;
a new combined-source result supplements the original baseline. The test
`python3 -B tools/check_metadata.py` protects benchmark discovery, normalized
metadata, lineage and compressed/raw-byte semantics during future changes.

## Interpretation and limits

`null` means a value is not available in the maintained metadata; the paired
status or `metadata_gaps` explains why. It never means zero or an affirmative
claim that the source lacks that information. Native labels are authoritative
for details not yet normalized into the inventory. Units are retained verbatim
when they originate in a data header. UTC and TDB are not interchangeable.
HAPI parameter records preserve fill constants and quality descriptions.

Existing curated source IDs remain available. Additional URLs receive stable
content-derived identifiers. An assumption entry's identifier is based on its
section and heading; rewording a heading is an identifier migration, whereas
moving it within a section does not change it. Citations in the Moonshots
dossiers are tagged as a historical archive. A URL collected from prose is
`citation_only_not_independently_vetted` unless it already belongs to the curated
catalogue. This indexing does not upgrade historical forecasts, secondary pages
or project notes into measurement evidence.

CSV/TSV cells and Python string literals are parsed before collecting URLs, so
source references in adjacent columns cannot become a single spurious URL.
Test harnesses, generated exports and vendor implementation internals are not
scanned as scientific citations; vendor source and rights entries remain in the
asset registry. For dynamically constructed requests, the exact completed query
must be retained in the observation manifest. The registry does not crawl
external publications for their secondary bibliographies.

Machine-readable **metadata** do not guarantee machine-readable **source
content**. An external scanned PDF, image, disappearing API or access-restricted
article remains such a source. The registry explicitly records upstream content
readability as unverified. It preserves links and provenance without copying
third-party publications or inventing a text extraction. To support a new
numerical claim, retain an authorized native product, its label and checksum,
then identify the variables, units, frame, time coverage and transformation.
Structured prose is an index, not an automatically inferred physical ontology.

The remaining scientific and provenance gaps stay visible. Numerical values in
ordinary prose are not all converted to typed parameters, instrument
uncertainties cannot be inferred from displayed precision, and a passing byte
integrity test does not validate a physical model. Register an observational
comparison separately with its quantity, observation operator, temporal/spatial
matching, uncertainty and applicability before making an accuracy claim.

## Reuse and a later DOI

The [component rights record](reuse.html) remains authoritative. Public access
does not grant a universal licence. Original code/prose currently have no general
downstream licence; some visual inputs have attribution or noncommercial terms.
The machine-readable records expose that limitation and retain each asset's
terms. This update does not relicense third-party inputs or declare the project
fully FAIR-certified.

The maintainer is **Ulrich Warring**,
[ORCID 0000-0001-8081-9718](https://orcid.org/0000-0001-8081-9718),
`ulrich.warring@physik.uni-freiburg.de`, Physikalisches Institut, University of
Freiburg. The [project record](../data/metadata/project.json) includes the ORCID
record and [a primary publication's author/correspondence record](https://www.nature.com/articles/s41467-025-57840-4)
used to verify the identity. Contributor asset credits remain separate.

**DOI registration is deferred to an explicit release decision.** No DOI has
been reserved, minted or inserted as a placeholder. Until a release exists,
cite the exact Git commit, observation epoch, product IDs, model settings and
the underlying instrument/data references. Before the first archival release:

1. Choose a version/tag and a preservation service; review the author list.
2. Resolve original-material licensing and verify redistribution terms for the
   exact deposited bundle, including rendered media.
3. Freeze the observation fixtures, code, provenance and validation results;
   run the complete verification suite from that snapshot.
4. Deposit the versioned snapshot and record the service's **actual** version
   DOI. If the service supplies a separate concept DOI, identify it separately.
5. Update the project citation, CFF and RO-Crate with the returned identifier and
   release date, regenerate the exports and verify the deposited files.

This process follows the [FAIR principles](https://www.go-fair.org/fair-principles/),
the [RO-Crate 1.1 specification](https://www.researchobject.org/ro-crate/specification/1.1/)
and the [Citation File Format](https://citation-file-format.github.io/).
FAIR describes findability, accessibility, interoperability and reuse; it does
not replace scientific validation, licensing decisions or long-term preservation.
