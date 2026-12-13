# Independent retrieval review · 13 December 2026

## Decision and checkpoint

Independent review of [PR #18](https://github.com/uwarring82/moon-twin/pull/18)
found **no blocking defect** in the frozen adjudication, evidence alternatives,
scoring denominators, content authentication or reproducibility. The contribution
is suitable to merge with history preserved after verification of the final
documentation checkpoint. A green build establishes reproducibility, not usable
visitor retrieval or independent scientific validation.

| Reviewed record | Identity |
| --- | --- |
| Main at review | `b2650be8618e318b3e02e5a42ff0ba4233b427ed` |
| Original retrieval baseline | `c42da410dd19db5438d82e4f73f0e34fa4517ed5` |
| Frozen protocol, inputs and evaluator | `ae96b190250e991e8b754f12482ceffafae3254e` |
| Reviewed evaluation head | `44e91faca1e6c50c80feab80b4538896e30ad2ae` |
| Reviewed tree | `2d2170c77fa39a96d5503929467e5e6a30ac3cbe` |
| Retained result SHA-256 | `fc8d4eee46f37def335b976768c1eae8bb6c0b2df95da86fb721e2d7f8325cb2` |

The final review comment on PR #18 records the added documentation commit, its
fresh CI and the resulting merge identity. This note does not invent its own
commit hash or claim a deployment before it happens. The checkpoint adds this
handoff, root navigation and regenerated FAIR metadata only. The original
[implementation handoff](2026-12-13-retrieval-validation.md), frozen files,
baseline and results remain historical records without edits.

## What was independently checked

Three separately scoped ChatGPT reviewers assessed source adjudication,
metrics, and freeze/history integrity. The coordinating reviewer read the
protocol and report, inspected relevant implementation and CI logs, and replayed
all exact queries through the standalone CLI. This remains same-model review;
no independent human adjudication is claimed.

- **Source adjudication:** all 32 cases, 89 source checks (74 unique locators),
  55 production evidence excerpts/hashes across 11 source files, and seven
  fictional source records were checked. All claim/evidence/qualification IDs,
  47 recorded field-level corrections and 32 adjudication decisions agree with
  the frozen gold. The 13 production files referenced by source checks are
  unchanged from the original baseline. The review tests support within the
  retained source records, not independent physical truth.
- **Acceptable alternatives:** one complete claim bundle may satisfy multiple
  facets where it contains the necessary support. In particular, H23's tighter
  B002-criterion bundle also includes the full historical-criterion note; it can
  carry that facet without erasing the distinct criteria. H01/H03, H10, H20,
  H24, H25 and H27 alternatives preserve their stated qualifications. The
  synthetic revision case separates a truthfully labelled superseded record
  from an accepted-current-value query contract.
- **Metrics:** an independent calculation without importing the evaluator
  reconciled all 32 cases from the gold and raw responses. Alternative-aware
  claim/evidence recall, per-record MRR/nDCG, required qualifications, returned
  metadata and cohort denominators agree. Physical UTC is half-open, and source
  revision precedence is a separate question. Unsupported clarification and
  conflict signaling are not manufactured by the scorer.
- **Reproduction:** all 25 evaluator tests pass and the retained result
  reproduces byte-for-byte. Independent subprocess calls to
  `tools/query_knowledge.py` reproduce all 32 complete raw responses in
  `diagnostics.json`, including metadata. The 15 original retrieval tests pass;
  all 18 development fixtures are unchanged and excluded from evaluation
  estimates. The 26 generated knowledge resources and FAIR integrity checks pass.

## Freeze authentication and its limits

All five baseline files were compared with their SHA-256 values and original
Git objects at the baseline, integrated main, freeze and reviewed head. All nine
freeze-listed inputs and `freeze.json` match the immutable freeze objects.
Independent authentication used `git --no-replace-objects`; no replacement refs
were present. The freeze is the direct parent of the results commit. The result
hash and reconstructed deterministic first-run stdout hash match the execution
record. Original #12/#16 contribution heads remain ancestors.

These checks establish content identity and recorded ancestry. Git commit dates,
the execution record and a reproducible stdout hash do **not** independently
prove publication before every possible private run, or historical author
blindness. Those remain the disclosed prior session's process assertions. No
contradictory evidence was found, but this review is not an external timestamp
attestation or human audit of authoring access.

One nonblocking hardening item remains for a future evaluator version:
`verify_committed_inputs` uses ordinary Git commands, which honor local
`git replace` refs. A temporary-repository probe demonstrated replacement-byte
acceptance under the original ID. The reviewed clone had no such refs, and its
actual objects were independently verified with replacement disabled. Future
authentication should disable replacements explicitly. Do not edit the frozen
v1 harness merely to apply this improvement retrospectively.

## Result and CI interpretation

| Cohort / measure | Verified result |
| --- | --- |
| Production queries | 28/28 no-match |
| Evidence-bearing production queries | 0/24 complete evidence; recall@1/3/5, MRR and nDCG all zero |
| No-evidence probes | 3/3 no-match; no demonstrated discrimination from the 24 positive misses |
| Remaining production case | One missing-referent case with no required positive facet |
| Production returned-record applicability/fidelity | Undefined: zero returned records |
| Synthetic evidence coverage | 3/4 complete; five returned records, kept separate |
| Synthetic metadata / query-contract exclusion | 5/5 preserved; 1/5 records excluded by the current-value query contract |

The conflict case retrieves nothing. Temporal markers are only a limited
disclosure proxy; conversational clarification and explicit conflict signaling
remain unavailable. This designed, correlated audit set gives no population
accuracy estimate. The 24 evidence-bearing misses establish a retrieval failure.
The 28 empty outputs do not establish successful scientific abstention.

[Original full CI run 49122833102](https://github.com/uwarring82/moon-twin/actions/runs/49122833102)
passed for the reviewed head. The logs show that Actions checked GitHub's test
merge `fa1bb0ded63d251a074891af11da35314ca4a450`; its tree is exactly identical
to the reviewed head. Logs verify 117 Python tests, 106 Node tests, frozen-result
reproduction, publication/media checks, and the complete Chromium/WebGL
workflow. Browser execution is GitHub CI evidence; this review does not claim
a new local browser or physical-device accessibility inspection. Fresh CI is
required again after adding this documentation checkpoint.

## Small next step, before tuning

Keep [#1](https://github.com/uwarring82/moon-twin/issues/1) and
[#11](https://github.com/uwarring82/moon-twin/issues/11) open. Their unresolved
physical-validation, retrieval-comparison and assistant objectives are not
completed by this reproducibility checkpoint.

1. Ask a human domain reviewer to adjudicate the existing 32 cases against the
   pinned evidence and qualification requirements. Record disagreements in an
   append-only review; preserve v1 gold/results unchanged. If a correction is
   needed later, label a new evaluation version explicitly.
2. Before retrieval development, have a human custodian obtain a small fresh
   sample, for example 12–16 visitor-authored questions. Include evidence-bearing,
   unavailable-evidence and missing-context questions; report these strata
   separately. Avoid paraphrases of the exposed bank. Review evidence/alternatives
   without retrieval outputs and seal the exact questions and labels away from
   the developer. Commit only their digest and protocol until evaluation. A
   small designed sample remains a diagnostic, not population accuracy.
3. Use separate development material to develop any later candidate-admission
   or vocabulary changes. Freeze baseline, variant, corpus, metrics and stopping
   rule before the custodian evaluates the sealed sample once. Publish the
   sample and all outcomes afterwards. No tuning on this exposed v1 bank.

No new sample was authored or exposed in this review, and no retrieval change
was made. Stop here at the verified merge checkpoint; further development needs
its own work package.

## Reproduce this review's central checks

Use a full Git checkout containing the freeze commit:

```sh
python3 -B tools/check_retrieval_evaluation.py
python3 -B tools/evaluate_retrieval.py --check
python3 -B tools/check_knowledge_query.py
python3 -B tools/build_knowledge.py --check
python3 -B tools/build_metadata.py --check
python3 -B tools/check_fair.py
git diff --check
```

Use PR #18's final review and main's current CI for publication identity; use
this dated note for the review scope, findings, limits and next task. Selective
reads and local summaries bounded this session; no exact context-utilization
measurement is claimed.
