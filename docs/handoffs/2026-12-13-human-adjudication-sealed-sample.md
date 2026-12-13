# Human adjudication and sealed-sample preparation · 13 December 2026

Branch: `eval/human-adjudication-sealed-sample`. One preparation contribution
for [issue #11](https://github.com/uwarring82/moon-twin/issues/11), published as
[PR #19](https://github.com/uwarring82/moon-twin/pull/19); do not merge
without independent review or continue into retrieval optimization.

## Starting state and preservation

Fetched main at `be648fe9fa72bb01c9065d66f7423862c3d6f997`, matching the supplied
checkpoint, with no intervening commits or open PRs. Read root instructions,
current handoff, the retrieval review/validation handoffs, frozen protocol,
issue #11 and PR #18 discussions. Issues #1/#11 remain open. Other existing
concept issues #13/#14 are outside this work package.

| Preserved identity | Reference |
| --- | --- |
| Original lexical baseline | `c42da410dd19db5438d82e4f73f0e34fa4517ed5` |
| Immutable v1 freeze | `ae96b190250e991e8b754f12482ceffafae3254e` |
| Original evaluation | `44e91faca1e6c50c80feab80b4538896e30ad2ae` |
| Independent review head | `9b60cd965a4b6af920ef7f82183a33a9c5273a0f` |
| Merged reviewed main | `be648fe9fa72bb01c9065d66f7423862c3d6f997` |
| Prior merged-main CI/Pages | [49127806044](https://github.com/uwarring82/moon-twin/actions/runs/49127806044) |

The original retriever, index/manifest, curated claims, all 18 development
fixtures, frozen evaluator/checks, protocol, adjudication, results and diagnostics
are unchanged. No tuning, query rewriting, gold amendment, embedding, answer
generation, MCP service or physical-model change was introduced. The large
diagnostics JSON was not loaded for this preparation.

The established failure remains: 28/28 production queries returned no-match;
24 require evidence and have zero recall/MRR/nDCG. Three empty no-evidence probes
do not establish discrimination. Production returned-record rates have zero
denominator and are undefined. The four synthetic cases remain separate. Those
are the already reviewed v1 findings, not new prospective measurements.

## Added materials

- [Human packet](../../evals/human-review-v1/README.md): 28 production and four
  fictional cases in separate outcome-free worksheets. Questions/context, facets,
  alternatives, exclusions, source links and actual qualification values are
  preserved. All prefilled judgments are agent-generated; human decisions remain
  pending. A separate template records identity/date, exposure, disagreements,
  proposed corrections and superseded review IDs without overwriting v1.
- [Prospective protocol](../../evals/sealed-sample-v1/protocol.md): fixed 14-case
  designed sample (8 evidence-bearing, 3 unavailable-evidence, 3 missing-context),
  human roles, private custody, recruitment limits, pre-output adjudication,
  two freezes, separate denominators, no retries and complete publication.
  Blank registration/sample/execution templates and two structural schemas
  are preparation only; no actual visitor questions or human labels exist here.
- `tools/sealed_sample.py`: strict structural checks and salted SHA-256 over
  exact original bytes. The public fictional toy is distinct from human data.
  Checks do not establish scientific truth, real identities, publication time
  or absence of earlier private access/execution. No Git authentication is
  performed; replacement-ref hardening remains future work for a new evaluator.
- `tools/build_human_review_packet.py`: small deterministic source-only packet
  renderer, never reading retrieval results or diagnostics. CI checks the packet
  and the new fictional integrity tests alongside all existing gates.

## Validation and publication

Local checks pass: **131 Python tests and 106 Node tests**, deterministic
knowledge/FAIR generation, frozen v1 result reproduction, source checks,
transcript/media/publication checks and `git diff --check`. Both worksheets
regenerate exactly; 14 of the Python tests cover fictional sealed-sample
integrity, and the retained toy commitment verifies. A scoped
same-model review assessed the prospective protocol/commitment and identified
one chronology clarification: precollection recruitment fields are published
first; final author IDs/log hashes/sample commitment are appended after private
collection and adjudication. This was corrected. No human adjudication is
claimed by this development review.

| Published source checkpoint | Exact reference |
| --- | --- |
| Source head | `44a3eb0bed3d8dc3b3ddf96b0999bd3887fed254` |
| Checked source tree | `7828e1ea18b6b3351f54b8b01d5276c8aa83a3ac` |
| Complete source CI | [49130625436](https://github.com/uwarring82/moon-twin/actions/runs/49130625436), passed |
| CI test merge | `5420b2c3544b576327ca92baac382a4bb32a21f0` (same tree as source head) |

CI logs independently show the 131 Python/106 Node tests, frozen reproduction,
all source/publication gates and the complete Chromium/WebGL workflow passed.
The source CI is evidence for the source head above. The
[publication verification record](https://github.com/uwarring82/moon-twin/pull/19#issuecomment-7675465378)
identifies this later documentation checkpoint's exact head and fresh full CI;
check that record for final-head verification. This avoids inventing the hash
of a commit inside its own contents. This follow-up changes only handoff
documentation and regenerated metadata; the worksheets, utility and frozen
baseline retain their source-checkpoint bytes.

Local Git had no push credentials. Publication used the connected GitHub API,
with every uploaded blob and the complete remote tree compared to local Git
object IDs; fetching confirmed identical bytes and preserved parent history.
Browser evidence is from GitHub CI; no new local/physical-device browser review
or Pages deployment is claimed. PR deployment is skipped as intended. No
generated metadata was hand-edited.

```sh
python3 -B tools/build_human_review_packet.py --check
python3 -B tools/check_sealed_sample.py
python3 -B tools/sealed_sample.py verify evals/sealed-sample-v1/toy-sample.json --salt-file evals/sealed-sample-v1/toy-salt.hex --commitment evals/sealed-sample-v1/toy-commitment.json
python3 -B tools/check_retrieval_evaluation.py
python3 -B tools/evaluate_retrieval.py --check
python3 -B tools/build_knowledge.py --check
python3 -B tools/build_metadata.py --check
python3 -B tools/check_fair.py
git diff --check
```

## Precise remaining human work and stop

1. A human domain reviewer completes the exposed-v1 packet and supplies separate
   dated decision records, including prior exposure and unresolved disagreements.
2. Appoint a human custodian, two scientific adjudicators and an evaluator
   outside retrieval development; publish role acceptance and the precollection
   recruitment/scope/corpus registration. Roles may overlap only as specified.
3. Visitors author the actual questions. The custodian follows receipt-order
   selection/quotas; humans inspect evidence and adjudicate without outputs.
   Keep all question/label/salt/log bytes away from public Git and developer
   contexts. No agent may supply these as independent human evidence.
4. Publish Freeze A's salted digest and observed publication receipt before
   separately authorized development. Later freeze all variants/scoring and
   evaluate once under Freeze B. Publish every outcome and the exact reveal.

Stop at this reviewable preparation checkpoint. The actual human sample,
scientific adjudication and a future prospective evaluator remain pending.
The broader objectives in #1 and #11 stay open; this PR does not close them.
