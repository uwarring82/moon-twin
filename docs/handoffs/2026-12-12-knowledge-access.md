# Knowledge access handoff · 12 December 2026

Roadmap: [issue #11](https://github.com/uwarring82/moon-twin/issues/11).
Branch: feat/knowledge-access-v0.1.
Scientific-source review baseline: 55cc6bd5ede11da485a342bd448b8404339ded14.

## Implemented

- A curated slice of 21 claims, six entities and 55 exact evidence records.
- A strict small schema and additional checks for references, UTC intervals,
  source IDs, exact source locators, excerpt identity and source-file hashes.
- Deterministic JSON-LD, entity HTML/Markdown/JSON, a retrieval index,
  a snapshot/input manifest, llms.txt and a scoped sitemap.
- Offline lexical retrieval with explicit entity, UTC and mode context;
  results retain evidence, assessment, uncertainty and limitations.
- FAIR inventory/RO-Crate inclusion and derivation links. Generated knowledge
  outputs do not become independent source-citation occurrences.
- Publication link checking for nested knowledge pages and browser coverage
  under the hosted project prefix.
- Development retrieval fixtures and regression tests; no held-out retrieval
  performance or LLM answer-accuracy claim.

The claims cover flag state, landed/ascent geometry, event-time precision,
terrain and illustrative detail, observation context and gauge limitations,
B002 acceptance criteria and B008's indeterminate physical accuracy.

## How to resume

Read [the architecture and reproduction guide](../knowledge-access.md), then
the [curated records](../../data/knowledge/apollo11.json) and
[generated manifest](../../knowledge/manifest.json).

Regenerate knowledge before metadata:

    python3 -B tools/build_knowledge.py
    python3 -B tools/build_metadata.py
    python3 -B tools/build_knowledge.py --check
    python3 -B tools/check_knowledge.py
    python3 -B tools/check_knowledge_query.py
    python3 -B tools/check_metadata.py
    python3 -B tools/check_fair.py
    python3 -B tools/check_publication.py

Use --mode now for present-state examples. Without a temporal context the
retriever exposes potentially relevant historical records and marks their
applicability as not evaluated. Its output is evidence retrieval, not a generated
answer. The first assistant must preserve that distinction.

## Decisions and limitations

The builder consumes maintained records, not generated metadata. The graph
snapshot hashes actual inputs and producer dependencies; the review baseline
is a scientific source checkpoint rather than a self-referential build commit.
Every current evidence file was checked against that baseline.

File-level hash changes require claim review. The schema does not yet implement
unit/frame compatibility or quantified uncertainty objects. The lexical
baseline does not evaluate arbitrary natural-language entailment, multilingual
retrieval, graph expansion or unstructured source drawings.

Next useful increment: independently review the 21 support relationships and
reserve a new question set before changing retrieval. Then add graph expansion
and the visitor assistant over the same records. The public resources work
without a model backend; MCP hosting and fine-tuning remain roadmap work.

No simulation parameter or physical principle changed.

## Integration checkpoint

The engineering-source contribution reached main during implementation. Its
assumptions-register addition was reviewed: it links candidate engineering
sources and explicitly preserves existing production parameters. All 55 pinned
excerpts remain supported. The review baseline and affected file hashes were
advanced after checking every evidence file against the new main commit.
