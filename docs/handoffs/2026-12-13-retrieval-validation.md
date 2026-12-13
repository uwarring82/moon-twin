# Integration review and retrieval validation · 13 December 2026

Branch: `eval/knowledge-retrieval-v1`. Stop after the two requested work
packages; no retrieval optimization was performed. Start with the
[evaluation report](../retrieval-validation.md), [frozen protocol](../../evals/retrieval-v1/protocol.md)
and [independent integration review](../reviews/2026-12-13-integration-review.md).

## Completed integration review

Reviewed #17 at `c42da410dd19db5438d82e4f73f0e34fa4517ed5` against main
`62c2a3e54eb71926b2a6abd3406429b3031aac7a`. Two scoped independent reviewers
found no blocking scientific/provenance or software-integration defect. All 55
evidence records, their 11 source files and preserved contributions were
checked. Local execution passed 92 Python and 106 Node tests and all
generation/FAIR/media/publication checks.

Merged #17 at `b2650be8618e318b3e02e5a42ff0ba4233b427ed` without squash or rebase.
Both original PR heads remain ancestors and GitHub automatically recognized
#12 and #16 as merged. #9's eight scoped website items were reconciled and
closed with explicit accessibility and future film-export limits. #1 and #11
remain open; no unresolved scientific objective was closed.

The prior exact-head full browser execution is inherited evidence:
[49116858602](https://github.com/uwarring82/moon-twin/actions/runs/49116858602).
The merged-main workflow independently completed on GitHub:
[49120873313](https://github.com/uwarring82/moon-twin/actions/runs/49120873313).
This session's local Chromium attempt exited 127 because the launcher targets a
missing executable. It did not weaken or skip repository browser gates. No
new physical-device Safari or visual/accessibility inspection is claimed.

## Frozen evaluation

| Record | Exact identity |
| --- | --- |
| Baseline code | `c42da410dd19db5438d82e4f73f0e34fa4517ed5` |
| Published pre-execution freeze | `ae96b190250e991e8b754f12482ceffafae3254e` |
| Freeze tree, identical to local tested preregistration | `7cac9fe1723bcec6b3cd7b9142735089dccd8c54` |
| Final adjudicated gold SHA-256 | `cd80001961e922527ad17e3c77315aefe600076bc3fcfe0a9e7df5c791998fa5` |
| Deterministic results SHA-256 | `fc8d4eee46f37def335b976768c1eae8bb6c0b2df95da86fb721e2d7f8325cb2` |

The existing lexical retriever, index, manifest, curated claims and 18
development fixtures are hash-frozen and unchanged. A blinded production
author and separate adjudicator prepared 28 questions; a separate author
provided four synthetic cases. All 32 cases and 89 source locators were
adjudicated before any retrieval run. Full original hashes and pre-execution
corrections are in `evals/retrieval-v1/adjudication.json`. The synthetic fixtures
are explicitly fictional and never enter the production graph/index. These
are same-model agents, not independent human gold.

The independently reviewed evaluator passed 25 toy/unit tests before freeze.
Git object authentication, input hashes, alternatives, ranking denominators,
half-open intervals, metadata loss and absent capabilities have dedicated
checks. CI fetches complete Git history to authenticate the freeze offline.

First evaluation: **all 28 production questions returned no-match**. The 24
evidence-bearing cases have zero evidence/claim recall, MRR and nDCG. Three
no-evidence probes also return no-match; this is not demonstrated scientific
discrimination. No production returned-record applicability/fidelity rate is
defined because the denominator is zero. Synthetic coverage is 3/4; conflict
retrieval fails and explicit conflict signaling/clarification are unavailable.
The source-revision probe includes a truthfully labelled superseded record,
violating its accepted-value query contract without establishing a false
assertion. The report retains separate denominators and exact limitations.

An independent standalone CLI replay matches all 32 results. All 24 positive
production cases retain relevant candidates after context filtering, but no
eligible candidate passes the unchanged 0.5 weighted lexical-coverage gate.
Their maximum coverages span 0.05554–0.42994; 23/24 queries have more than half
their weighted vocabulary absent from the searchable index fields. Full raw
responses and diagnostic methodology are retained in
`evals/retrieval-v1/diagnostics.json`. No variants or query rewrites were run.

## Reproduction and publication

```sh
git fetch origin
git switch eval/knowledge-retrieval-v1
python3 -B tools/check_retrieval_evaluation.py
python3 -B tools/evaluate_retrieval.py --check
python3 -B tools/build_knowledge.py --check
python3 -B tools/check_knowledge_query.py
python3 -B tools/check_fair.py
```

Use current `HANDOFF.md` for the complete test suite. New full-suite counts are
117 Python tests (92 existing + 25 evaluator tests) and 106 Node tests. The
review request records the exact final published head and its fresh CI run;
this avoids inventing a self-referential commit hash in its own contents.
Generated FAIR exports were regenerated; no generated file was hand-merged.
Repository-backed artifacts are retained in Git rather than a separate bundle.

## Open limits and next session

No embeddings, fine-tuning, MCP runtime, answer generation, ranking change,
scientific parameter change or new validation claim was introduced. Historical
baselines, source ancestry, existing rights and DOI decisions remain intact.
The result measures this designed audit set, not population accuracy. Published
questions are exposed and must not become tuning data for a claim of held-out
improvement. Source consistency and software verification remain distinct from
model intercomparison and independent physical validation.

The requested scope is complete. Context was reassessed after integration and
at this checkpoint; exact utilization is unavailable. Selective source reads,
local comparisons and narrowly delegated reviews reduced further context
growth. A fresh session is appropriate for the next independent PR review.

### Prompt for the next session

Continue `uwarring82/moon-twin` as an independent reviewer. Fetch current main,
open PRs and discussions; read `AGENTS.md`, `HANDOFF.md` and this dated handoff.
PR #17 merged at `b2650be8618e318b3e02e5a42ff0ba4233b427ed`; #12/#16 are preserved
ancestors. Review the PR from `eval/knowledge-retrieval-v1` before changing it.
Its immutable pre-execution freeze is
`ae96b190250e991e8b754f12482ceffafae3254e`.

Verify adjudication, denominators, freeze authentication and exact-head CI.
Reproduce the 32-case result: all 28 production queries return no-match, while
the four synthetic cases remain a separate cohort. Keep the 18 development
fixtures and original baseline intact. Do not optimize against this exposed
set or reinterpret empty results as successful scientific abstention. If the
PR is sound and CI passes, merge preserving history; leave #1/#11 unresolved
objectives open. Recommend the smallest next evaluation/development step,
including human adjudication and a fresh sealed sample before future tuning.
Do not add embeddings, an assistant or new scientific scope without a new
instruction. Use targeted excerpts and local summaries, aim for 30–50k context
with a 60k planning ceiling, and stop at one verified checkpoint with a dated
handoff and exact commit/CI references.
