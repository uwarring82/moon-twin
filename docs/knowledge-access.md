# Knowledge access v0.1

Status: a working static evidence slice and an offline lexical retrieval baseline.
Roadmap: [issue #11](https://github.com/uwarring82/moon-twin/issues/11).
[Readable entry](../knowledge/index.html) · [Manifest](../knowledge/manifest.json) ·
[Graph](../knowledge/graph.jsonld) · [Curated records](../data/knowledge/apollo11.json).

## What this increment provides

The index covers Apollo 11, Chang’e 4, Chandrayaan-3 and Luna 17. Start with
the [mission field guide](mission-artifacts.html) to view the exhibits. The
manifest’s `mission_archive` lists each catalogue, its schema and direct links
to the explorer, field guide, local image and source. Each claim retains its
human review status alongside its supporting or qualifying
repository excerpts, exact locators, whole-file SHA-256 values, source IDs,
applicability, assessment and limitations. These are curated summaries of the
existing evidence, not newly acquired measurements or independently validated
answers.

The records are published as a JSON-LD graph, one small HTML/Markdown/JSON set
per entity, a search index and a discovery manifest. The ordinary pages require
neither WebGL nor JavaScript. An offline command returns relevant records with
their evidence and limitations. No language model, embedding service, live
telemetry request, chatbot or MCP server runs in this increment.

The intended next layers are a visitor assistant and a read-only interface for
connected external assistants. Both should consume the same evidence bundles.
Fine-tuning is a possible later optimization of evidence use, tool selection and
explanation; current scientific facts remain in versioned repository records.

## One maintained evidence chain

The dependency direction is:

1. Existing authoritative source catalogue, artifact registry, terrain records,
   assumptions, model records and validation protocols.
2. The curated knowledge slice, which declares exact support and qualifications.
3. Generated knowledge resources.
4. Existing input inventory, source export and RO-Crate packaging.

The knowledge builder reads original registers rather than generated metadata.
It rejects generated knowledge/metadata, RO-Crate, citation/discovery exports
and its own curated input as evidence. This prevents a generated summary from
becoming its own evidence and avoids a hash cycle. Existing source IDs are
preserved; aliases are normalized only when integrating with the existing FAIR
inventory. Generated copies of citations are excluded from source discovery.

The graph uses stable public entity-page URLs and claim anchors. Source nodes
reuse catalogue URLs. JSON-LD maps every emitted property through an explicit
context; source derivation uses PROV-O. Evidence edges distinguish support,
qualification and documentation of implementation. The graph supplies a
navigable description; it does not infer scientific validity.

## Scientific semantics

Evidence type, assessment, physical uncertainty and applicability are separate.
A passed regression or model comparison is not independent measurement accuracy.
Missing information is not zero, absence or proof of falsehood.

Historical-state and observation-coverage intervals are start-inclusive and
end-exclusive. A missing bound does not establish that a state was observed
throughout an infinite interval. The accompanying note is part of the record.
Model-capability claims describe this software/evidence snapshot, not an
instrument measurement at a requested UTC.

Presence, pose, operation and condition are separate. The flag records do not
turn "left behind" into "currently upright". Observation-context records do not
turn NOAA upstream samples into local Eagle measurements. The B002 records
retain the original 60 s criterion, separate 5 s checks and unknown physical
uncertainty. B008 remains a conditional same-image diagnostic.

This version filters by entity, UTC and observing mode. It does not yet provide
typed quantity/unit/frame compatibility checks. Numerical values, spatial
sampling and frame qualifications remain in the cited records and readable
statements. The schema deliberately supports unknown/not-applicable uncertainty
statuses in this slice; it does not fabricate numerical uncertainties.

## Reproduce and inspect

Use Python 3.9 or newer from the repository root. Generation and retrieval use
the standard library and retained files only.

    python3 -B tools/build_mission_guide.py
    python3 -B tools/build_knowledge.py
    python3 -B tools/build_metadata.py
    python3 -B tools/build_knowledge.py --check
    python3 -B tools/check_knowledge.py
    python3 -B tools/check_knowledge_query.py
    python3 -B tools/check_metadata.py
    python3 -B tools/check_fair.py

The generation order matters. Knowledge outputs must exist before FAIR metadata
can include their bytes and lineage. CI checks the committed outputs; it does
not regenerate them silently.

For a present-state question, provide the intended mode explicitly:

    python3 -B tools/query_knowledge.py "Is the flag still standing?" --entity apollo11-flag --mode now

For a selected historical state:

    python3 -B tools/query_knowledge.py "Eagle landed geometry" --entity apollo11-eagle --utc 1969-07-21T18:00:00Z --mode replay

Inspect the comparison contract:

    python3 -B tools/query_knowledge.py "B002 physical accuracy" --entity apollo11-validation

The command returns JSON with snapshot identity, context, ranked records and
reasons. The evidence and limitations remain attached. Ranking scores describe
the retrieval heuristic, not confidence in scientific truth. Without an
explicit UTC/mode, temporal applicability is not evaluated and records from
different historical intervals can be returned. The tool does not infer a clock
from words such as "still" or "now".

Try `python3 -B tools/query_knowledge.py "photograph of Yutu-2"`. For media
queries the search also checks exhibit titles, labels and kinds. The
`artifact_results` array lists distinct matching exhibits linked to the returned
claims, with attribution and source URLs. Other examples include “When did
Vikram land?” and “How far did Lunokhod 1 travel?”.

The baseline uses disclosed lexical fields and vocabulary normalizations.
It does not perform semantic embedding search, graph expansion, numerical
calculation or answer generation. Unsupported questions can return no match,
which means outside the indexed evidence coverage rather than false.

The [development question fixtures](../evals/knowledge-qa.jsonl) exercise the
curated slice and known failures. They are author-reviewed regression examples,
not independent holdouts or a general retrieval-accuracy estimate. Compare
future lexical, semantic and graph-assisted variants on separate held-out
questions before making performance claims.

The [first separate retrieval evaluation](retrieval-validation.md) freezes the
earlier Apollo-only implementation and preserves those 18 fixtures. It reports 28 independently
authored/adjudicated production questions and four separate synthetic stress
cases. All production queries returned no-match; the 24 evidence-bearing cases
therefore have zero recall. The evidence records remain useful for direct
inspection, but this result does not support general visitor-question retrieval
quality. No ranking or gold-label adjustment followed the evaluation. The
published set is now an exposed audit set; reserve fresh questions before tuning.

## Versioning, drift and source review

The knowledge snapshot hashes the sorted input/producer hash manifest. It can
be reproduced without Git metadata or previous generated outputs. Producer
dependencies include the reused schema checker and metadata module.

Start with the exhibit claims in the [review queue](../knowledge/review-queue.md).
Compare the statement, qualifications and exhibit text to the original source.
For a completed check, set that claim’s `review_status.state` to
`human-reviewed`, put the reviewer’s name in `review_status.reviewer` and
the ISO calendar date (YYYY-MM-DD) in `review_status.date`. Leave both fields
null while `human-review-pending`. The legacy Apollo 11 claims use
`not-recorded` where no human decision is documented. Return a changed claim
to pending until the revised text and support have been checked. Regenerate
the guide, knowledge resources and FAIR metadata after any decision.

Review the [editorial comparisons](layers.json) separately. Each pair uses the
same review fields as a claim. Its two `find` entries locate supporting text.
Check the question, interpretation and sources on both sides before signing
the pair. The queue, comparison guide and manifest are generated from these
fields. A review of one record leaves the other statuses unchanged. Regenerate
with `python3 -B tools/build_mission_guide.py` and `python3 -B tools/build_knowledge.py`.
The pair themes are independent of companion project layers.

The document field `reviewed_against` identifies the default source revision.
An individual evidence record can specify `source_commit` to pin a newer
excerpt. Input hashes identify the actual bytes. Keep these revisions stable
across builds that leave the sources unchanged.

If a cited source file changes, the build fails even if the quoted fragment
survives. This deliberately conservative first version requires a reviewer to
check the affected statements, update their support and hashes, and advance
the source revision to a commit containing those exact source bytes when needed.
Verify that each pinned source URL identifies those bytes. Never refresh hashes
automatically to silence a failed check. Unrelated source edits may therefore
require explicit re-review; a later version could add finer-grained drift rules.

Changes to physical values or principles still follow AGENTS.md and the
assumptions register. This increment adds access metadata and makes no physical
parameter changes. Existing component rights and preservation limits remain in
the [reuse record](reuse.html).

## Public and connected access

The generated [llms.txt](../llms.txt) provides compact topic navigation under the
GitHub Pages project path. HTML pages link to it and advertise their Markdown
representations. The [sitemap](../sitemap.xml) lists the evidence entry points;
it is intentionally not an assertion of complete site coverage.

These are ordinary public resources. They do not guarantee that any crawler
discovers, indexes or interprets them correctly. The JSON manifest is a
Moon Twin contract, not a purported universal discovery standard.

A future MCP service can expose search, claim lookup, entity state, validation
records and bounded model calculations. A hosted chat/MCP runtime requires a
separate service from static GitHub Pages; its source and deployment
configuration can remain here. Keep public query tools read-only, credentials
server-side, and source text separate from instructions controlling tools.

## Next increments

1. Independent review of the claim-to-source relationships and a larger,
   separately held-out question set.
2. Typed quantities, frame/unit applicability, topic aliases and bounded graph
   expansion, evaluated against this simpler retrieval baseline.
3. More precise document/sheet/figure access for equipment drawings, retaining
   extraction uncertainty and rights.
4. A visitor assistant using the current scene's object, UTC and mode, with
   citation support checks and explicit unknowns.
5. An optional MCP adapter over the same retrieval contract and bounded
   computational tools.
6. Fine-tuning only where measured failures justify it.

## Design references

- [JSON-LD 1.1](https://www.w3.org/TR/json-ld11/) and [PROV-O](https://www.w3.org/TR/prov-o/).
- [RO-Crate](https://www.researchobject.org/ro-crate/); the current repository profile is retained.
- [llms.txt proposal](https://llmstxt.org/).
- [MCP resources](https://modelcontextprotocol.io/specification/latest/server/resources) and [tools](https://modelcontextprotocol.io/specification/latest/server/tools).
- [Retrieval-augmented generation](https://arxiv.org/abs/2005.11401), [GraphRAG](https://arxiv.org/abs/2404.16130), [retrieval-augmented fine-tuning](https://arxiv.org/abs/2403.10131).

### Reproducing the historical benchmark

The exhibit-aware query tool has changed since the v1 preregistration. The
[archived query implementation](../tools/frozen/query_knowledge_v1.py) must
match the original Git object and its preregistered SHA-256. The replay adapter
puts the pinned Git object back at its original path in an isolated checkout.
It never imports the current query implementation for that score. The original
evaluator, gold questions, results and human worksheets remain fixed.

Run `python3 -B tools/reproduce_frozen_retrieval.py` and repeat with
`--human-review` for the worksheet replay. Test the live implementation with
`python3 -B tools/check_knowledge_query.py`. The historical benchmark score
does not measure the performance of the exhibit-aware implementation.
