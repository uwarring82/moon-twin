# Human adjudication of the exposed v1 audit set

**Preparation only; no human decisions have been collected.** The worksheets
copy the original agent-generated expectations and source records. A previous
agent review checked their consistency, but did not make them human gold.

- [Production worksheet](production-worksheet.md): all 28 production cases.
- [Synthetic worksheet](synthetic-worksheet.md): four fictional stress cases,
  kept in a separate cohort and judged only against their invented conditions.
- [Blank decision record](decision-template.json): one new record per reviewer
  and case. This file is a template, not a completed human review.

The packet intentionally excludes retrieval outputs and measured scores. Its
source material is already public; withholding outputs here cannot establish
that a human has never seen them. Record prior exposure, including uncertainty,
without claiming retrospective blindness.

## Human task

A human domain reviewer should read each question and its consciously supplied
context before assessing the prefilled judgment. Inspect the pinned sources,
then decide whether each required facet, acceptable substitute, qualification,
exclusion and missing-context requirement is justified. The appendix includes
the actual applicability, uncertainty, limitations and assessment fields, plus
exact retained-source locations and upstream references. Multiple source IDs may share
ancestry; do not count them as independent measurements.

The human decision is **accept**, **disagree** or **indeterminate**. Give a
reason for disagreements or inability to decide. Propose corrections with exact
source locators; distinguish an incorrect source interpretation from genuinely
missing evidence. Check source-revision precedence separately from physical
time, and presence separately from pose, operation and current condition.

Fill the reviewer identity/role, review date and exposure fields. If there are
two reviewers, each submits their own record. A subsequent reconciliation is a
new record naming both earlier records and preserving unresolved dissent. A
blank field is pending, not acceptance. Do not invent a human review identity
or let an agent submit the template as human evidence.

## Keep decisions separate and append-only

Copy `decision-template.json` to a new unique file under `decisions/`, for
example `decisions/review-001-H01.json`, after the reviewer has supplied an
actual decision. Use public review identifiers/identities agreed by the human;
avoid unnecessary personal information. A completed record must contain:

- A unique record ID, case ID and matching cohort; the exact frozen gold
  identity/hash already supplied in the template.
- `template_only: false`, replacing the template's `true` only after a human
  supplies the decision; `decision` must no longer be `pending`.
- A human reviewer identity and role, an ISO calendar date, and an exposure
  declaration (`true`, `false` or `null` for unknown).
- A decision, its reason, any disagreements and proposed corrections, and the
  exact source links/locators actually consulted.
- `supersedes_record_ids` for a correction or reconciliation; retain all earlier
  files. An empty list means the first review by this reviewer of that case.

Use strings for disagreements. For each proposed correction, give the gold JSON
pointer, proposed replacement value, reason and supporting source links/locators.
For `sources_consulted`, record the exact URL and locator actually inspected.

Leave the generated worksheets, frozen `evals/retrieval-v1/` gold, evaluator,
protocol and results unchanged. A future corrected evaluation must receive a
new version and preserve the original comparison; human decisions must never
silently replace v1. This task prepares review materials and does not authorize
tuning against these now-exposed cases.

## Provenance and verification

The original judgments are pinned to freeze
`ae96b190250e991e8b754f12482ceffafae3254e`, with gold SHA-256
`cd80001961e922527ad17e3c77315aefe600076bc3fcfe0a9e7df5c791998fa5`.
See the [original adjudication](https://github.com/uwarring82/moon-twin/blob/ae96b190250e991e8b754f12482ceffafae3254e/evals/retrieval-v1/adjudication.json)
for earlier agent corrections/disagreements and the
[independent review](../../docs/handoffs/2026-12-13-retrieval-review.md) for its
scope and authentication limits. A human need not read measured results to use
the worksheets; the latter review document does contain outcomes.

The small generator reads only the gold, adjudication, frozen index/baseline
and cited source records. It never reads retrieval results or diagnostics. It
checks recorded input/source hashes, exact locators and 28/4 case coverage.

```sh
python3 -B tools/build_human_review_packet.py --check
```

`--check` verifies deterministic worksheet bytes without writing. Regeneration
is for repairing the derived packet, not for modifying human decision files:

```sh
python3 -B tools/build_human_review_packet.py
```

These are source-consistency checks, not independent human adjudication or
scientific validation. The separate prospective protocol prepares a fresh
visitor sample; none is generated by this packet.
