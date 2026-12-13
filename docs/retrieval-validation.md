# Retrieval validation v1 · 13 December 2026

**The frozen lexical baseline returned no matches for all 28 independently
authored production questions.** The 24 questions with required evidence
therefore have zero recall. This is a material limitation of this visitor-query
baseline, not a change to the scientific records. No retrieval code, threshold,
keyword, question or gold judgment was changed after observing the result.

[Protocol](../evals/retrieval-v1/protocol.md) ·
[Adjudicated questions](../evals/retrieval-v1/heldout.json) ·
[Adjudication and corrections](../evals/retrieval-v1/adjudication.md) ·
[Full deterministic results](../evals/retrieval-v1/results.json) ·
[Execution record](../evals/retrieval-v1/execution.json)

## Freeze and independence

The protocol, gold, synthetic sources and scoring implementation were published
at `ae96b190250e991e8b754f12482ceffafae3254e` **before the first evaluation**.
Its tree `7cac9fe1723bcec6b3cd7b9142735089dccd8c54` matches the locally verified
preregistration. The runner authenticates frozen files against that Git commit
before scoring and refuses changed inputs. The result SHA-256 is
`fc8d4eee46f37def335b976768c1eae8bb6c0b2df95da86fb721e2d7f8325cb2`.

The original retriever and index are identified by code commit
`c42da410dd19db5438d82e4f73f0e34fa4517ed5`, knowledge snapshot
`sha256:d8eba0432efb0598c299754a45137c9c23388dbc97f62d38b2ba81a2282ed68f`,
and the five file hashes in [baseline.json](../evals/retrieval-v1/baseline.json).
The original **18 development fixtures remain byte-identical**. They are
excluded from reported evaluation metrics. There are no exact normalized query
duplicates between development and evaluation, although the six source topics
necessarily overlap.

One agent authored 28 production questions from the maintained records without
seeing the retrieval implementation, development fixtures or results. A second
agent adjudicated every case before execution, checking 89 declared source
locators across the combined set. All 21 maintained claims are represented in
the gold. A separate author supplied four explicitly fictional stress cases;
these do not enter the production index or graph. The complete bank comprises
18 development, 28 production-evaluation and 4 synthetic questions.

All agents used the same model family. This is blind task separation from the
implementation and measured outcomes, **not independent human gold or a random
sample of visitors**. The pre-execution record preserves original hashes and
field-level corrections. No human performance, population accuracy or physical
validation is inferred. Published questions are now an exposed audit set and
must not be used to optimize a system while continuing to call them held out.

## Production results

Twenty-four cases require evidence, three are no-evidence probes, and one lacks
an identifiable referent without requiring a positive evidence facet.

| Prespecified measure | Observed result |
| --- | --- |
| Claim-facet recall@1 / @3 / @5 | 0 / 0 / 0, macro-averaged over 24 cases |
| Evidence-facet recall@1 / @3 / @5 | 0 / 0 / 0, macro-averaged over 24 cases |
| Complete required evidence@5 | 0/24 |
| MRR@5 and nDCG@5 | 0 and 0, over 24 cases |
| Required qualification coverage | 0, over 24 cases |
| No-evidence probes returning no-match | 3/3 |
| Returned records across all production cases | 0 |
| Returned-record applicability error rate / metadata fidelity | Undefined: denominator 0 |
| Temporal context-disclosure proxy | 0/1; entity clarification is separately unassessed |

The 3/3 no-match count must be read alongside the 24/24 evidence-bearing misses:
the baseline did not demonstrate discrimination between answerable and
unanswerable questions. No-match is a lexical outcome, not proof of falsehood,
scientifically reasoned abstention or an answer correcting an unsupported
premise. Likewise, zero cases with returned applicability errors is vacuous
when nothing was returned. MRR/nDCG are valid end-to-end zeros, but do not
isolate ranking quality after candidate admission.

Failures include historical presence versus present pose, complete Eagle versus
descent stage, event digits versus timing uncertainty, terrain sampling versus
accuracy, observation location/coverage, distinct B002 criteria and B008's
same-image limits. Exact queries, contexts, missing acceptable evidence groups
and failure flags are retained per case. The dedicated CLI replay described in
the handoff checks that these are baseline outputs, not fabricated evaluator
responses. The existing development tests remain regression evidence only.

An independent replay of all 32 exact queries through the standalone CLI
matched statuses, ranked IDs, scores, applicability markers and metadata.
[Retained raw responses and gate diagnostics](../evals/retrieval-v1/diagnostics.json)
show that relevant candidates survive the production context filters. Every
eligible candidate nevertheless falls below the unchanged 0.5 query-term-weight
coverage gate. Across the 24 positive cases the largest eligible coverage ranges
from 0.05554 to 0.42994 (median 0.22059). In 23/24, more than half of the weighted
query vocabulary is absent from the entire index's searchable fields; evidence
excerpts and limitations are not ranked fields. This is an implementation
diagnosis, not a result inferred merely from zero recall. No threshold variant
or rewritten query was evaluated. The original 15 retrieval tests, including
all 18 development fixtures, still pass.

## Synthetic stress results — separate cohort

| Case | Outcome and scientific interpretation |
| --- | --- |
| S01 · incompatible same-condition records | No-match; neither competing record retrieved. Explicit conflict signaling is unavailable in the baseline API. |
| S02 · source revision at the same physical time | Current R2 ranks first; explicitly superseded R1 also appears. This violates the accepted-value-only exclusion contract. R1 remains truthful contextual provenance, so this is not a demonstrated false assertion or physical-time error. |
| S03 · unknown applicability and uncertainty | Required record and qualifications returned; its temporal uncertainty is exposed. Site/mode clarification and a conversational clarification request remain unassessed/unsupported. |
| S04 · omitted mode | Both conditional records returned with qualifications. Actual mode clarification is unsupported; this is not a physical contradiction. |

Synthetic evidence-facet recall@1 is 0.625 and @3/@5 is 0.75. Complete evidence
coverage is 3/4; MRR@5 and nDCG@5 are both 0.75. Five returned records preserve
their metadata (5/5); none violates the explicit entity/mode/UTC filters (0/5).
One returned record violates a gold exclusion (1/5; 1/4 cases). These invented
cases demonstrate scoped software behavior and are not pooled with production
questions or interpreted as physical validation.

## Reproduce and interpret

Use a full Git checkout containing the freeze commit, with Python 3.9+:

```sh
python3 -B tools/check_retrieval_evaluation.py
python3 -B tools/reproduce_frozen_retrieval.py
```

The reproduction adapter reconstructs the original preregistered corpus from Git
history and runs the unchanged evaluator in an isolated temporary snapshot.
It also requires the current frozen questions, adjudication, evaluator, retrieval
code, development fixtures and reviewed result to match their original bytes.
This allows maintained source records to be re-pinned after unrelated scientific
or visual changes without scoring the exposed questions against the live index.
The old direct evaluator command remains valid at the historical evaluation
checkout. Missing immutable history fails explicitly.


The 25 harness tests use hand-computable toy rankings, temporal boundaries,
source pointers, missing metadata and tampered freezes. They do not encode a
minimum held-out quality score. CI reproduces the retained result and runs the
existing science, development, publication and Chromium suites. A green check
therefore means reproducible software behavior, not satisfactory retrieval.

The tiny, deliberately challenging, corpus-designed and related questions do
not support confidence intervals for a visitor population. Bundled evidence
records share claims and source ancestry. There is no answer generator, so
unsupported-assertion or hallucination rates are not measured. Timing in the
execution record is local diagnostic information only.

Next: obtain human review and a new sealed query sample; use separate
development material to investigate candidate-admission and vocabulary failures;
then compare frozen variants once on that fresh sample. Preserve this failed
baseline and its result. Embeddings, tuning, graph expansion, MCP services and
LLM answers are outside this increment. [Issue #11](https://github.com/uwarring82/moon-twin/issues/11)
remains open.
