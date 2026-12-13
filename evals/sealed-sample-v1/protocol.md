# Prospective visitor retrieval evaluation · preparation v1

**Status: protocol and blank materials only. No human sample has been collected,
adjudicated, committed or evaluated.** Related: [issue #11](https://github.com/uwarring82/moon-twin/issues/11).
The [existing audit worksheets](../human-review-v1/README.md) are a separate task.
Their agent judgments and exposed v1 results cannot supply independent fresh gold.

## Scope and selection, fixed before recruitment

The question is whether a frozen retriever finds applicable evidence in the
existing English-language Apollo 11 knowledge slice. This is a designed,
small diagnostic of evidence access, not an estimate of visitor-population
accuracy, generated-answer quality or physical accuracy.

Target **14 verbatim visitor-authored questions**: **8 evidence-bearing,
3 unavailable-evidence and 3 missing-context**. Report each stratum separately.
The fictional utility examples, four synthetic v1 cases and 18 development
fixtures never enter these counts. Topics may overlap the six-entity corpus;
question text must not be copied, paraphrased or solicited from the exposed bank.

Before collection the custodian publishes the precollection fields of
[registration.template.json](registration.template.json): named adjudicators,
custodian, evaluator and developers (stable public pseudonyms are acceptable),
actual visitor group/channel, English language, UTC opening/closing dates, and
corpus. Selected-author IDs, private-log hashes and the sample commitment remain
pending at this stage. After collection, append a seal record referencing the
exact precollection registration; do not rewrite its recruitment terms.
Close after 14 days or 30 submissions, whichever comes first, or when all
quotas are filled. Select the first eligible submissions in receipt order in
each stratum, at most two selected questions per author. Keep the receipt order,
eligibility reasons, strata, exclusions and duplicate detection in a private log.
Do not silently expand recruitment or replace hard questions with easier ones.
If the quotas cannot be filled, publish the shortfall and stop without evaluation.
A different design needs a new registration before another collection.

Visitors use the public site and submit their own question and any deliberately
supplied entity, UTC, mode and site context. Do not repair wording or add context
to improve retrieval. Obtain consent to publish anonymized text and judgments
after evaluation. Agree any necessary privacy redaction with the author before
selection/sealing and log it; do not collect private facts in the sample. Ask
about prior exposure to v1, development fixtures or retrieval outputs. Exposed,
developer-authored, agent-authored and copied cases are ineligible here; record
the reason without sending their text to developers.

## Human roles and access

| Role, assigned before collection | Responsibility |
| --- | --- |
| Visitor authors | Author questions without inspecting retrieval implementation, fixtures or outputs; confirm wording/context and publication consent. |
| Two human scientific adjudicators | Independently propose facets, alternatives and qualifications from the frozen source records, then reconcile before any retrieval outputs. Neither judges their own question. |
| Human custodian | Retain exact sample, salt, draft judgments, selection/consent/access logs outside this public repository, developer machines, chats, agents and CI. Publish only the public records before reveal. |
| Retrieval developer(s) | Receive protocol, corpus identity and aggregate quotas; use separately sourced development material. No fresh questions, labels or partial scores before the single evaluation. |
| Evaluator | A human outside retrieval development who verifies frozen identities, runs all registered variants once and publishes all outcomes. May be the custodian. |

The custodian/evaluator may also adjudicate; disclose overlaps. At least two
distinct adjudicators must accept each case. Developers cannot be authors,
adjudicators, custodians or evaluators for this sealed sample. Record human
identity/role acceptance and prior exposure honestly; a role string is not proof
of human participation. A separate human resolves any unreconciled dispute, or
the case is ineligible before sealing. No agent fills a required human role.

## Labels and sources before outputs

Use [sample.schema.json](sample.schema.json) and the blank
[sample.template.json](sample.template.json) **in the custodian's private storage**.
Copy the one blank case to fill the 14 specified slots; the unfilled template is
deliberately invalid. Evidence IDs use the existing `claim-id-evidence-N`
convention with positive integer N and a positively judged, nonexcluded carrier.
All final decisions must be accepted before seal. Retain the two independent
proposals, disagreements, corrections, source inspection and dated acceptance.

Use the v1 meanings of claim/evidence groups: every group is a necessary facet
(AND); `any_of` members are acceptable substitutes (OR). Judge each alternative
against exact pinned source records, with a reason. A single complete bundle may
satisfy several facets; evidence IDs are correlated records, not independent
observations. `relevance` grades 3/2/1/0 mean direct support/substantive support/
useful context/unlisted. Freeze these grades before outputs. Record exact
source URLs and locators (JSON pointer, section/lines, page/figure as appropriate),
qualifying fields and their rationale, and explicitly excluded claim IDs.
Read the source content; an existing citation or accessible link is not proof.

Adjudicators verify that every claim/evidence ID exists in the pinned index,
each alternative actually supplies its facet, and qualifications preserve time,
place, mode, uncertainty, limitations and coverage. Inspect upstream evidence
where necessary. Snapshot and hash any additional inspected source privately;
do not add it to the retrieval corpus. Missing source access is an adjudication
limit and may make a case ineligible. A source must not enter the corpus merely
because a fresh question reveals a gap.

- **Evidence-bearing:** answerable with qualified evidence in this corpus;
  nonempty claim and evidence facets and positive relevance are required.
- **Unavailable-evidence:** the requested support is unavailable in this corpus.
  Record the search/inspection rationale and relevant boundary sources, with no
  required positive facets or positive ranking judgments. This does not assert
  falsehood, global absence of evidence or successful scientific abstention.
- **Missing-context:** at least one explicitly null context dimension is needed
  before a categorical claim. State which and why. Applicable explanatory
  evidence/qualifications may be required; report their metrics within this
  stratum, never pool them into the eight evidence-bearing cases.

The structural utility does not verify scientific support, source existence,
source bytes, consent, real people or actual access separation. Those are
custodian/adjudicator gates. Complete and hash a pre-seal snapshot of the private
selection, independent-adjudication and access logs; put their hashes in the
public registration and retain the original bytes for later inspection.

## Corpus and two public freezes

Use the corpus at `be648fe9fa72bb01c9065d66f7423862c3d6f997`, whose unchanged
index/manifest/curated claims and original retriever hashes are in
[v1 baseline.json](../retrieval-v1/baseline.json). The manifest's `inputs` pins
the maintained sources. Preserve all those files and source dependencies.
Keep the original lexical baseline `c42da410dd19db5438d82e4f73f0e34fa4517ed5`
as the comparator; identify it with its exact file hashes, not a branch name.

**Freeze A, before retrieval development:** publish the completed registration,
exact protocol/schema/utility revisions and file hashes, corpus identity and
salted sample commitment. Custodian retains actual questions, labels and salt.

**Freeze B, before any evaluation outputs:** complete
[execution.template.json](execution.template.json), fixing the original baseline
and at most one variant, exact code/configuration hashes, same corpus hashes,
adapter/scorer code and hashes, invocations, limit 5, runtime, timeout, deterministic
seed if needed and variant order (baseline first). Test a future scorer/adapter
using fictional data before freezing it. This contribution does not implement a
new evaluator. The original v1 scorer remains byte-for-byte unchanged; its
equations below define the intended measures, not permission to edit its harness.
Publish Freeze B and its receipt before the custodian supplies private inputs
to the evaluator. Neither developer nor author receives interim outcomes.
The original CLI accepts entity, UTC and mode, but no site argument. Keep site
context in the sample and explicitly record this unsupported baseline capability;
an adapter must not silently inject it into question text or claim it was applied.

If a later variant changes corpus coverage, this comparison no longer isolates
retrieval; stop and register a different experiment with a fresh sample.
Until Freeze A is complete, this preparation is not a sealed evaluation and
provides no authorization to tune against exposed v1.

## Exact-byte commitment and publication evidence

The custodian creates a cryptographically random 32-byte salt privately (for
example `secrets.token_hex(32)` in Python) and saves its 64 lowercase hex digits
with an optional final LF. Never reuse the public toy salt for human data.
The sample is strict UTF-8 JSON, without BOM, duplicate keys or nonfinite numbers.
Hash **the original bytes**, not parsed/reformatted JSON:

```text
SHA-256(b"moon-twin-sealed-sample-v1\x00" + bytes.fromhex(salt_hex) + sample_bytes)
```

The separator is the displayed ASCII text followed by one NUL byte. Whitespace,
key order, line endings and the final newline all affect identity. No Unicode or
JSON canonicalization is applied. Retain exactly the sealed file and salt; do
not open/save it through a formatter. The utility emits a digest, byte length,
sample kind/identity and corpus identities, never the salt or questions/labels.
The salt makes guessing a small hidden sample harder; it is not encryption.

Publish the commitment and protocol reference in a public GitHub PR/comment or
other inspectable repository record. Record its full commit SHA (if applicable),
public URL, provider record ID, provider-reported publication time, observation
time in UTC, exact retained receipt/snapshot path and SHA-256. Use the receipt
fields in both registration and execution templates. Retain the raw provider
response/snapshot outside the committed private bundle to avoid circular hashes.
Record changed/deleted/superseded public records explicitly. The final publication
receipt cannot be contained in the very commit it identifies; append it in a
later record/comment and link the two. A person other than the custodian should
observe the public freeze and acknowledge it before development/execution.

A hash establishes content identity. Public provider records and independent
observation support publication chronology, with their own limits. **Neither a
hash nor a Git commit date alone proves historical blindness or absence of earlier
private runs.** Retain dated human attestations and append-only access/run logs;
these remain process evidence, not cryptographic proof of non-execution. Any
premature access or run invalidates the prospective blind claim and must be
reported, even if the commitment still verifies.

This utility reads files only and does not authenticate Git. For future Git-based
authentication, disable replacement objects explicitly (`git --no-replace-objects`)
and verify raw full-SHA objects and file hashes. The nonblocking v1 replacement-ref
item remains [future work](../../docs/handoffs/2026-12-13-retrieval-review.md#freeze-authentication-and-its-limits);
do not alter the frozen harness to apply it.

## Measures, denominators and missing capability

Keep the [frozen v1 definitions](../retrieval-v1/protocol.md#prespecified-metrics),
with the following reporting units. Publish numerators, denominators, per-case
rankings/absent facets and raw outputs for every variant and every stratum.

| Measure | Denominator / treatment |
| --- | --- |
| Claim/evidence-facet recall@1/3/5 | Mean of each case's satisfied facets / required facets, over cases with that type of facet, separately by stratum. Empty retrieval contributes zero for a nonempty requirement. |
| Complete evidence coverage@5 | Cases satisfying all required evidence groups / cases with nonempty evidence groups, separately by stratum. |
| MRR@5; nDCG@5 | Cases with prespecified positive relevance, separately by stratum. Reciprocal first positive rank; DCG uses `(2^grade-1)/log2(rank+1)`, normalized by ideal top five. |
| Required qualification coverage | Mean fraction of required qualification groups met with all named fields preserved; denominator is cases with such groups. |
| Applicability errors / gold exclusions | Erroneous or excluded returned records / all returned records, plus affected cases / all attempted cases in the stratum. Half-open physical UTC intervals and entity/mode apply; model-capability scope is distinct. A truthful excluded archival record is not a false assertion. |
| Metadata fidelity | Returned records preserving evidence, applicability, uncertainty, limitations and assessment exactly / all returned records. |
| Unavailable-evidence empty-response proxy | Valid no-match responses / all attempted unavailable-evidence cases (planned 3); also list every returned record. This alone demonstrates no scientific discrimination. |
| Missing-context behavior | Planned 3 missing-context cases; publish required dimensions and actual supported signals. Clarification is unavailable/unassessed for an API without that capability. Temporal disclosure can be a separately named v1 proxy, never proof of a clarification question. |
| Technical failures and completion | Failures / attempted cases, plus attempted / planned for every variant and stratum; include every error and unattempted case. |

Zero denominators are `null`/undefined, never 0% or 100% success. A technical error
is not a no-match or an abstention. For attempted evidence cases with no usable
response, coverage/ranking/qualification contributions are zero and the error
is also reported; no fictitious returned records enter fidelity denominators.
Do not average records, cases or strata together without their separate counts.
No binomial confidence intervals, population accuracy, significance claim or
answer/hallucination metric is justified by this designed retrieval sample.

## Stopping, disputes and complete publication

Stop collection at the stated limit. Before sealing, correct/reject disputed
cases only by the logged eligibility rule; never consult retrieval outputs.
If a clerical defect is discovered after Freeze A but before any output/access,
preserve the old commitment, document the reason and publicly supersede it with
a newly sealed version and fresh salt. Renew the observation/attestation before
continuing. If a developer learns hidden content, abandon the blind comparison;
do not silently reseal it as fresh.

Run the registered baseline and optional variant **once per case**, with no
query edits, adaptive thresholds, extra variants or selective reruns. Continue
to record remaining planned attempts after a case error when possible. A global
infrastructure failure ends the evaluation; publish incomplete attempts and
errors. No restart is authorized by this protocol. Success/failure scores never
determine when to stop. After outputs, disputed/invalid cases and original labels
remain in the primary record; append proposed corrections and clearly separate
sensitivity analyses with changed denominators. Do not replace cases or rewrite
the preregistered primary labels/results.

After the one evaluation, publish **all** exact committed sample bytes and salt,
human judgments/disagreements, source and corpus identities, both freezes and
receipts, access/run attestations, all variants/configurations, complete raw
responses, scores, environments, errors, deviations and case exclusions/disputes.
Verify the revealed bytes against the original commitment. Preserve line endings
on publication (Git may normalize text; use an explicitly binary byte-preserving
artifact or `-text` attribute in a later results contribution and verify again).
Publish consented pseudonyms; never invent consent or retrospectively redact the
committed primary file. Once exposed, this is another audit set, not a tuning
set that can still be described as held out.

**Human action still required:** appoint/accept roles, complete the existing-v1
human review separately, register recruitment, collect and adjudicate real visitor
questions privately, and publish Freeze A with observed publication evidence.
Keep #1 and #11 open; no optimization, actual fresh sample or human judgment is
delivered by this preparation.
