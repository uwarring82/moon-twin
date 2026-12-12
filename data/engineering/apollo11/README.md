# Apollo 11 engineering evidence

This folder holds a **candidate source register**, not a second production model
manifest. The renderer still reads
[`data/models/apollo11-equipment/manifest.json`](../../models/apollo11-equipment/manifest.json).
No source in this increment changes a mesh, historical state or B008 result.

[Visitor guide](../../../docs/apollo11-engineering.html) ·
[Register](registry.json) ·
[Handoff](../../../docs/handoffs/2026-12-12-apollo11-engineering.md)

## Scope and fields

The initial register contains 21 document/archive records, 24 candidate
constraints, 11 questions or classification safeguards, and 13 artifact families.
The constraints include an explicit unknown aperture pitch and a flown-accessory
filter; they are not 24 adopted dimensions. Thirteen acquired PDF scans have
SHA-256 digests, byte sizes and page counts. The scans remain external. Other
records describe web pages, individually inspected page images or archival
holdings; a null scan hash does not mean that a PDF was archived.

| Field | Meaning |
|---|---|
| `documents[].id` | Stable local document identifier used by constraints and families. |
| `documents[].source_id` | Alias in the project's `data/sources.tsv`, exported through FAIR metadata. |
| `record_url` / `download_url` | Catalog/provenance record and the inspected scan's download, separately identified. A download may be a mirror or a larger container. |
| `document_number`, `date`, `drawing` | Report/drawing identity, source date precision and structured revision/sheet/frame where established. Unknown fields stay null. |
| `applicability` | Mission, vehicle, flight/training state and unresolved revision applicability. |
| `inspection.locators` | Selected inspected pages or catalog sections, with one-based PDF page, printed page, figure and purpose. This is not a full-document audit. |
| `scan` | Hash, bytes and page count of the identified PDF. `retained_in_repository` is false throughout this increment. Hashes identify bytes, not accuracy or future availability. |
| `rights` | Source-specific statement and where it was found. Online access does not imply a redistribution license. |
| `candidate_constraints` | Original quantities and units, evidence links, uncertainty or null, limitations and `candidate_not_applied` status. |
| `converted_si` | Exact linear unit conversion where applicable; it preserves source precision. It is not a fitted measurement. |
| `questions_and_exclusions` | Different component boundaries, unknowns, unresolved discrepancies and resolved exclusions, distinguished by `status`. They are not all scientific contradictions. |
| `artifact_families` | Coverage and next work. This is not an exhaustive item-level inventory or a list of newly rendered objects. |
| `baseline` | Historical production/evidence hashes preserved by this increment. Future work should version its changes, not require production to remain frozen forever. |

## Source identity and inspection

All PDF page numbers are **one-based for the identified scan**. For example,
McCullough's paper occupies printed pages 171–175 but PDF pages 167–171 of the
hashed full symposium volume. A hash of that volume must not be presented as a
hash of a separately extracted article. Different scans may have different
front matter and page offsets.

To check a newly downloaded copy, run `sha256sum` on it and compare both its
digest and byte size with the corresponding `scan` entry. If bytes differ,
reinspect the file and page mapping before replacing the record. A publisher
may change compression, front matter or document contents without changing a
URL. No automatic upstream refresh is configured.

The record for the NARA finding aid has an inspected page locator but no retained
byte hash. Purdue's LM-5 handbook is a **catalog-only lead**; its contents were not
inspected. The 1970 UNT leveling-leg sheet is a **cataloged variant lead** with
unresolved Apollo 11 applicability, not an accepted source of flight dimensions.

## Validate the register

From the repository root, run:

```sh
node --test tools/check_engineering.mjs
```

The [retained audit](../../../tools/check_engineering.mjs) checks identifiers,
evidence links, source aliases, PDF page bounds, scan declarations, SI conversions
and candidate status. Mutation tests verify rejection of broken records. It runs
in the existing publication workflow and makes no network requests. It does not
verify the remote PDF bytes or certify the interpretation of a source. Historical
baseline hashes remain declarations of the earlier state; the audit does not
require future production geometry to keep those bytes.

## Adopting a constraint later

Establish the component boundary, mission and revision, then map the candidate to
a named parameter in the production manifest. Preserve original units and source
precision. Manufacturing tolerance, nominal design specification, photographic
estimate and measurement uncertainty are different concepts.

For adopted parameters, update the assumptions register with the source locator,
implementation and relevant check. Preserve B008's historical inputs and results;
use a new version or case for changed geometry. A source used to fit the model is
not automatically independent validation evidence. Final disposal and location
also require evidence beyond launch stowage plans.
