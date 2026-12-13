"""Fictional integrity tests only; no visitor questions, retrieval or scientific scoring."""

from copy import deepcopy
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

import sealed_sample as sealed

ROOT = Path(__file__).resolve().parents[1]
TOY = ROOT / "evals/sealed-sample-v1"


def encoded(value):
    return (json.dumps(value, indent=2) + "\n").encode("utf-8")


class SealedSampleTests(unittest.TestCase):
    def setUp(self):
        self.raw = (TOY / "toy-sample.json").read_bytes()
        self.sample = json.loads(self.raw)
        self.salt = sealed.salt_bytes((TOY / "toy-salt.hex").read_bytes())
        self.manifest = (TOY / "toy-commitment.json").read_bytes()

    def reject(self, sample):
        with self.assertRaises((ValueError, TypeError)):
            sealed.validate(encoded(sample))

    def test_retained_fictional_commitment(self):
        self.assertEqual(sealed.validate(self.raw)["kind"], "fictional-toy")
        sealed.verify(self.raw, self.salt, self.manifest)

    def test_duplicate_keys_nonfinite_numbers_bom_and_invalid_utf8(self):
        for raw in (b'{"a":1,"a":2}', b'{"a":NaN}', b'{"a":Infinity}', b'{"a":1e999}',
                    b'\xef\xbb\xbf{}', b'\xff', b'{'):
            with self.subTest(raw=raw), self.assertRaises(ValueError):
                sealed.strict_json(raw)

    def test_malformed_fields_do_not_seal(self):
        for mutate in (lambda s: s.update(unregistered=True), lambda s: s.pop("roles"),
                       lambda s: s["cases"][0].update(question=" "),
                       lambda s: s["cases"][0]["gold"].update(typo=[]),
                       lambda s: s["corpus"].update(index_sha256="not-a-digest"),
                       lambda s: s["cases"][0]["gold"]["relevance"].update({"toy-label-a": True})):
            sample = deepcopy(self.sample)
            mutate(sample)
            self.reject(sample)

    def test_duplicate_case_alternative_and_qualification_ids(self):
        for mutate in (lambda s: s["cases"][1].update(id=s["cases"][0]["id"]),
                       lambda s: s["cases"][0]["gold"]["claim_groups"][0]["any_of"].append("toy-label-a"),
                       lambda s: s["cases"][0]["gold"]["required_qualifications"][0]["fields"].append("limitations")):
            sample = deepcopy(self.sample)
            mutate(sample)
            self.reject(sample)

    def test_strata_and_missing_context_are_consistent(self):
        for mutate in (lambda s: s["cases"][0]["gold"].update(evidence_groups=[]),
                       lambda s: s["cases"][1]["gold"].update(relevance={"toy-label-a": 3}),
                       lambda s: s["cases"][2]["context"].update(entity="toy-widget-a"),
                       lambda s: s["cases"][2]["gold"].update(context_dimensions=[]),
                       lambda s: s["cases"][0]["gold"].update(acceptable_outcomes=["no-evidence"])):
            sample = deepcopy(self.sample)
            mutate(sample)
            self.reject(sample)

    def test_forbidden_and_unjudged_required_claims(self):
        for key, value in (("forbidden_claim_ids", ["toy-label-a"]), ("relevance", {})):
            sample = deepcopy(self.sample)
            sample["cases"][0]["gold"][key] = value
            self.reject(sample)

    def test_evidence_carriers_must_be_judged_and_not_forbidden(self):
        for evidence_id in ("invalid-evidence-0", "invalid-no-suffix", "unjudged-evidence-1"):
            sample = deepcopy(self.sample)
            sample["cases"][0]["gold"]["evidence_groups"][0]["any_of"] = [evidence_id]
            self.reject(sample)
        sample = deepcopy(self.sample)
        gold = sample["cases"][0]["gold"]
        gold["evidence_groups"][0]["any_of"] = ["excluded-evidence-1"]
        gold["relevance"]["excluded"] = 1
        gold["forbidden_claim_ids"] = ["excluded"]
        self.reject(sample)

    def test_unknown_roles_developer_overlap_and_self_adjudication(self):
        for role in ("authors", "adjudicators", "custodian", "evaluator"):
            sample = deepcopy(self.sample)
            if isinstance(sample["roles"][role], list):
                sample["roles"][role].append("toy-developer")
            else:
                sample["roles"][role] = "toy-developer"
            self.reject(sample)
        sample = deepcopy(self.sample)
        sample["roles"]["adjudicators"].append("toy-visitor")
        sample["cases"][0]["adjudication"]["reviewer_ids"] = ["toy-visitor", "toy-reviewer-a"]
        self.reject(sample)

    def test_dates_and_pending_review(self):
        for key, value in (("date", "2000-02-31"), ("decision", "pending"), ("reviewer_ids", ["toy-reviewer-a"])):
            sample = deepcopy(self.sample)
            sample["cases"][0]["adjudication"][key] = value
            self.reject(sample)
        sample = deepcopy(self.sample)
        sample["cases"][0]["context"]["utc"] = "2000-01-01T00:00:00"
        self.reject(sample)

    def test_prespecified_human_quota_and_author_cap_using_only_fictional_copies(self):
        # In-memory shape test: duplicated fictional widget text is NEVER human evidence.
        sample = deepcopy(self.sample)
        sample["kind"] = "human-sealed"
        self.reject(sample)
        sample["cases"] = [deepcopy(self.sample["cases"][i]) for i in [0] * 8 + [1] * 3 + [2] * 3]
        sample["roles"]["authors"] = ["toy-author-" + str(i) for i in range(7)]
        for i, case in enumerate(sample["cases"]):
            case["id"] = "fictional-copy-" + str(i)
            case["author_id"] = sample["roles"]["authors"][i // 2]
        sealed.validate(encoded(sample))
        sample["cases"][2]["author_id"] = "toy-author-0"
        self.reject(sample)

    def test_salt_and_every_manifest_identity_field_are_bound(self):
        for key, value in (("kind", "human-sealed"), ("sample_id", "wrong-id"), ("digest", "0" * 64),
                           ("sample_bytes", len(self.raw) + 1), ("algorithm", "other"),
                           ("schema_version", "other"), ("corpus", {"commit": "1" * 40})):
            manifest = json.loads(self.manifest)
            manifest[key] = value
            with self.subTest(key=key), self.assertRaises(ValueError):
                sealed.verify(self.raw, self.salt, encoded(manifest))
        with self.assertRaises(ValueError):
            sealed.verify(self.raw, b"1" * 32, self.manifest)

    def test_exact_bytes_not_reserialized_json(self):
        for changed in (self.raw + b"\n", self.raw.replace(b"\n", b"\r\n"),
                        json.dumps(self.sample, separators=(",", ":")).encode("utf-8")):
            self.assertEqual(sealed.validate(changed), self.sample)
            with self.assertRaises(ValueError):
                sealed.verify(changed, self.salt, self.manifest)
        for field in ("question", "rationale"):
            changed = deepcopy(self.sample)
            target = changed["cases"][0] if field == "question" else changed["cases"][0]["gold"]
            target[field] += " Fictional changed text."
            sealed.validate(encoded(changed))
            with self.assertRaises(ValueError):
                sealed.verify(encoded(changed), self.salt, self.manifest)

    def test_salt_format_and_blank_template(self):
        for salt in (b"0" * 63, b"0" * 64 + b"\r\n", b"A" * 64, b"z" * 64):
            with self.assertRaises(ValueError):
                sealed.salt_bytes(salt)
        with self.assertRaises(ValueError):
            sealed.validate((TOY / "sample.template.json").read_bytes())

    def test_cli_failure_does_not_echo_private_values(self):
        with tempfile.TemporaryDirectory() as temporary:
            path = Path(temporary) / "private.json"
            path.write_text('{"question":"PRIVATE-SENTINEL","question":"duplicate"}')
            run = subprocess.run([sys.executable, str(ROOT / "tools/sealed_sample.py"), "validate", str(path)],
                                 capture_output=True, text=True, check=False)
        self.assertNotEqual(run.returncode, 0)
        self.assertNotIn("PRIVATE-SENTINEL", run.stdout + run.stderr)
        self.assertEqual(run.stdout, "")


if __name__ == "__main__":
    unittest.main()
