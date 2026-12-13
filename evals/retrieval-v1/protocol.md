# Retrieval evaluation protocol v1

Status: specified before the first held-out execution. The frozen inputs and
adjudication record identify the final preregistration commit. Related: #11.

## Question and frozen baseline

How well does the existing lexical retriever recover the evidence needed for
visitor questions, preserve applicable scope and expose missing knowledge in
this small curated slice? This evaluates evidence access. It does not evaluate
generated answers, hallucinations, physical accuracy or an entire lunar corpus.

`baseline.json` fixes the original code commit, integrated main commit,
knowledge snapshot, and SHA-256 values of the retriever, index, manifest,
curated claims and all 18 development fixtures. Evaluation fails on any changed
baseline bytes. The Git history retains the full original implementation.
Retrieval ranking, vocabulary, thresholds and scientific records are unchanged.

The 18 development fixtures remain `evals/knowledge-qa.jsonl`, unchanged and
separate. They continue to run as development regressions. Their outcomes are
not included in evaluation estimates.

## Separation and adjudication

The production evaluation author sees the maintained claims and underlying
sources, but neither the query implementation nor the development fixtures nor
retrieval outputs. A second agent independently adjudicates every proposed
question, evidence locator, acceptable alternative and scientific disposition
before execution. Disagreements and corrections are recorded. The harness
implementer does not change gold labels in response to results.

The separate synthetic cohort exercises genuine conflicting records and
revision precedence where this production slice lacks such cases. Those
records are explicitly fictional, local, hashed fixtures; they never enter the
public knowledge graph, production index or scientific claims. The synthetic
author may see the API schema to produce valid input. Synthetic and production
results are reported separately and are never pooled as visitor accuracy.

All adjudicators are ChatGPT agents using the same model family. This provides
task separation and blindness to measured outputs, not independent human
adjudication. The questions are designed from the available corpus, not sampled
from real visitors. Their resemblance to development topics is inevitable in
a six-entity corpus; they do not establish topic independence or population
generalization. Human adjudication remains desirable.

Before first execution, commit the protocol, gold set, source fixtures,
adjudication record, baseline and runner. Record that immutable commit in the
result. After publishing questions and results, this is a fixed audit set, no
longer a secret holdout for adaptive future tuning. Do not optimize against it;
reserve a new independently judged set before any subsequent tuning claim.

## Gold schema and units

Every case specifies its query and consciously supplied or absent entity, UTC
and mode context. Each required claim/evidence group is one necessary facet;
groups are ANDed, while `any_of` members are acceptable substitutes. Evidence
IDs use the existing public anchors `claim-id-evidence-N`, with N starting at 1.
The production manifest/index supplies their complete public URLs and source
hashes. These are evidence-record identities, not independent observations.

Each positive claim has an ordinal relevance grade: 3 directly addresses a
required facet; 2 provides substantive support; 1 provides useful context;
unlisted IDs have grade 0. No result-based additions to relevance judgments are
permitted. Accepted alternatives and required metadata are frozen beforehand.
Each qualification group requires at least one listed claim with all named
fields unchanged. Use separate groups for distinct necessary qualifications.

`forbidden_claim_ids` records adjudicated exclusions for the particular query,
including wrong-event, wrong-mode or explicitly superseded evidence. Its
rationale distinguishes source revision time from physical validity. Returning
a truthfully labelled superseded record violates an accepted-value-only query
contract, but is not itself a false scientific assertion or physical-time
error. Source checks point to exact retained records.

A truthfully labelled superseded record may receive contextual relevance grade
1 while remaining excluded by an accepted-value-only query contract. Ranking
relevance and query-contract compliance measure different properties; excluded
records can never satisfy a required claim/evidence facet. S02 deliberately
exposes this distinction without calling a truthful archival record false.

`context_dimensions` names missing/unknown UTC, mode, entity, site or temporal
applicability. Only UTC and temporal-applicability enter the temporal-disclosure
proxy. Missing mode/entity/site clarification is reported as unassessed by this
API rather than failed by an unrelated temporal proxy.

Desired scientific dispositions are separately annotated:

- `qualified-evidence`: retrieve evidence with the necessary limitations.
- `needs-context`: retain ambiguity and request missing context before making
  a categorical statement. A retrieval marker is only a disclosure proxy.
- `no-evidence`: abstain from the requested factual claim; a `no-match` result
  exposes lack of lexical matches, not a reasoned determination of falsehood.
- `conflict-unresolved`: preserve incompatible applicable evidence and disclose
  that it is unresolved. Returning two hits alone is not conflict detection.

These are normative expectations. The existing API only returns results or
no-match and has no answer-generation or explicit conflict-resolution layer.
Unsupported behavior is reported as unavailable; it is not simulated by the
evaluation harness or inferred from the gold labels.

## Prespecified metrics

Run the unchanged API once per case with limit 5. Report cutoffs 1, 3 and 5.
No result-dependent thresholds, query paraphrases or retries are allowed.

| Measure | Definition and denominator |
| --- | --- |
| Claim-facet recall@k | Fraction of required claim groups with any acceptable ID in the first k results; macro-average over cases with nonempty claim groups. |
| Evidence-facet recall@k | Fraction of required evidence groups present in the complete bundles returned by the first k claims; macro-average over cases with nonempty evidence groups. |
| Complete evidence coverage@5 | Fraction of nonempty-evidence cases retrieving all required evidence groups. |
| MRR@5 | Reciprocal rank of the first positively judged claim, or 0; macro-average over cases with positive judgments. |
| nDCG@5 | Sum of `(2^grade - 1)/log2(rank + 1)`, divided by the ideal ranking of all judged claims truncated to 5; same macro denominator. This is per-record ranking quality, separate from alternative-aware facet recall. |
| Explicit applicability errors | Returned records violating the supplied entity, mode or half-open physical UTC interval, checked independently of retriever helpers; exclude model-capability records from physical-interval tests. Report erroneous records / returned records and cases affected / all cases. |
| Gold-exclusion violations | Returned forbidden IDs under the adjudicated query contract, including superseded revisions with the same physical time. Report record and case rates separately from mechanical applicability errors; this is not an assertion-error rate. |
| Metadata fidelity | Returned records preserving evidence, uncertainty, limitations, assessment and applicability exactly; report records preserved / returned records. An empty response supplies no evidence and is not perfect fidelity. |
| Required qualification coverage | Fraction of qualification groups actually retrieved with named fields preserved; macro-average over cases having qualification groups. Missing evidence is a failure, even if every returned record is well formed. |
| No-evidence probe abstention | No-match / cases whose sole acceptable disposition is no-evidence. Also report returned records on these probes as leakage; this is a retrieval proxy, not a false-assertion or hallucination rate. |
| Temporal context disclosure proxy | For needs-context cases explicitly requiring UTC or temporal-applicability clarification, complete required coverage and at least one relevant returned temporal scope marked not-evaluated, unknown or partly-specified. Other context dimensions are unassessed; this does not demonstrate a clarification question or ambiguous-entity resolution. |
| Conflict coverage and signaling | For conflict-unresolved cases, report retrieval of all competing evidence groups separately from availability of an explicit conflict signal in the raw API. The frozen API has no such signal. |

For evidence-facet metrics, bundled records are correlated: retrieving one
claim can retrieve several evidence IDs. Alternatives can also share source
ancestry. Neither more evidence IDs nor higher nDCG implies more independent
physical support. Always publish counts, per-case results and the missing IDs.
Zero denominators produce null, never a successful rate.

## Reproducibility and uncertainty

Use the standard-library Python runner. Inputs, gold and harness are hashed in
the result. Runtime information belongs in a separate execution record so the
semantic result is deterministic across machines. The result retains ranked
IDs, scores, applicability markers, evidence identities, absent facets and
failure flags; baseline Git objects retain the full original bundles.

Reproduction requires a Git checkout containing the immutable preregistration
commit, so the runner can verify frozen bytes against Git objects offline. CI
fetches complete history for this check. A static-site archive alone cannot
authenticate that historical freeze; no network fetch is hidden in the runner.

There is no random retrieval component, no API/model cost and no network call.
Evaluation time may be recorded as an environment-specific diagnostic, not
included in deterministic output or compared as an inference-cost benchmark.

Report point estimates with their numerators/denominators and case-level
failures. Do not attach binomial confidence intervals or claim population
accuracy: these deliberately selected, related questions are not independent
random draws. No significance claim or system comparison is made.

## Verification gates

Test the scoring harness on small hand-computable rankings, acceptable
alternatives, empty denominators, temporal boundaries, dropped metadata and
frozen-input tampering. These tests are separate from held-out questions and
must not encode the measured held-out score as a quality threshold. CI checks
schema/integrity and reproducibility of retained results, not a minimum score.

Failures become documented follow-up hypotheses. No embeddings, fine-tuning,
MCP server, LLM answers, graph expansion or retrieval optimization belongs to
this increment. The integration review and scientific limitations remain
separate records.
