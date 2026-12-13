# Fresh human sample: preparation only

No actual visitor question, human label or real sample commitment is present.
The [protocol](protocol.md) fixes a 14-case design and the actions required of a
human custodian. The [existing-v1 worksheets](../human-review-v1/README.md) serve
a separate human review of exposed cases.

| Material | Purpose |
| --- | --- |
| [Registration template](registration.template.json) | Publish recruitment/roles/corpus before collection; append commitment and publication evidence after private adjudication. |
| [Private sample template](sample.template.json) and [schema](sample.schema.json) | Copy outside the public repository and developer context. One blank case shows the shape; fill 8 evidence-bearing, 3 unavailable-evidence and 3 missing-context cases. |
| [Commitment schema](commitment.schema.json) | Public salted exact-byte digest and corpus identities; no salt or questions/labels. |
| [Execution freeze template](execution.template.json) | Later freeze baseline, at most one variant, adapter/scorer, settings and publication receipt before the single evaluation. |
| [Fictional toy sample](toy-sample.json), [public toy salt](toy-salt.hex), [toy commitment](toy-commitment.json) | Only demonstrate file integrity. Their invented widget questions and role names are not human evidence or lunar facts. Never use this salt for a real sample. |

## Verify the fictional demonstration

Run from the repository root, offline, using Python 3.9+:

```sh
python3 -B tools/check_sealed_sample.py
python3 -B tools/sealed_sample.py validate evals/sealed-sample-v1/toy-sample.json
python3 -B tools/sealed_sample.py verify evals/sealed-sample-v1/toy-sample.json --salt-file evals/sealed-sample-v1/toy-salt.hex --commitment evals/sealed-sample-v1/toy-commitment.json
```

`commit SAMPLE --salt-file SALT` prints only the public manifest. The custodian
uses it privately after accepting human labels, with a new secret random salt.
Hashing uses original bytes, so formatting/newline changes invalidate verification.
Both JSON schemas describe structural fields; the Python validator additionally
checks cross-field consistency, role separation, quotas and evidence carriers.
It does not fetch sources, inspect Git, run retrieval, or verify people, scientific
truth, custody, publication chronology or absence of earlier execution.

The sample template intentionally fails validation while blank. The registration
and execution templates are human process records, not automatically approved
registrations; their null fields must be completed at the specified phase.
No general schema engine, sample collector or prospective evaluator is added.

Stop after preparing and independently reviewing this contribution. The human
actions at the end of the protocol are still required before future development
or a claim that a fresh sample is sealed.
