"""Hand-computable evaluator checks, separate from held-out retrieval questions."""

from copy import deepcopy
import json
import math
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import evaluate_retrieval as evaluation


def record(identifier="r1"):
    return {"id": identifier, "entity_id": "object", "evidence": [{"path": "test-source", "excerpt": "retained"}],
            "uncertainty": {"status": "unknown", "note": "Unknown physical accuracy."},
            "limitations": ["A scoring test, not a physical observation."], "assessment": {"status": "limited"},
            "applicability": {"modes": ["replay"], "time_basis": "historical-state",
                "valid_from": "2000-01-01T00:00:00Z", "valid_until": "2000-01-01T00:01:00Z", "note": "test"}}


def response(*rows):
    output = deepcopy(list(rows))
    for row in output:
        row.update(score=1, applicability_status="not-evaluated")
    return {"status": "results" if rows else "no-match", "results": output}


def case(outcomes=None):
    return {"id": "unit", "cohort": "production", "category": "unit", "query": "unit", "context": {},
            "gold": {"claim_groups": [{"any_of": ["r1"], "reason": "facet"}],
                "evidence_groups": [{"any_of": ["r1-evidence-1"], "reason": "source"}],
                "relevance": {"r1": 3}, "forbidden_claim_ids": [],
                "required_qualifications": [{"claim_ids": ["r1"], "fields": ["limitations", "uncertainty"], "reason": "scope"}],
                "acceptable_outcomes": outcomes or ["qualified-evidence"], "rationale": "unit",
                "context_dimensions": ["utc"] if outcomes and "needs-context" in outcomes else [],
                "source_checks": [{"path": "test-source", "locator": "", "reason": "unit"}]}}


class EvaluationTests(unittest.TestCase):
    def test_alternatives_and_required_facets(self):
        groups = [{"any_of": ["a", "b"]}, {"any_of": ["c"]}]
        self.assertEqual(evaluation.coverage(groups, {"b"}), 0.5)
        self.assertEqual(evaluation.coverage(groups, {"b", "c"}), 1)
        self.assertEqual(evaluation.missing(groups, {"a"}), [["c"]])

    def test_hand_calculated_rank_two(self):
        metrics = evaluation.ranking_metrics(["irrelevant", "relevant"], {"relevant": 3})
        self.assertEqual(metrics["mrr"], 0.5)
        self.assertAlmostEqual(metrics["ndcg"], 1 / math.log2(3))

    def test_two_graded_records_and_cutoff(self):
        metrics = evaluation.ranking_metrics(["low", "high"], {"high": 3, "low": 1})
        expected = (1 + 7 / math.log2(3)) / (7 + 1 / math.log2(3))
        self.assertAlmostEqual(metrics["ndcg"], expected)
        self.assertEqual(evaluation.ranking_metrics(["irrelevant", "high"], {"high": 3}, cutoff=1)["mrr"], 0)

    def test_empty_denominators_are_not_success(self):
        self.assertIsNone(evaluation.ratio(0, 0)["value"])
        self.assertIsNone(evaluation.macro([None])["value"])
        self.assertIsNone(evaluation.ranking_metrics([], {})["ndcg"])
        self.assertEqual(evaluation.ranking_metrics([], {"r1": 3})["ndcg"], 0)
        self.assertIsNone(evaluation.summarize([])["metadata_fidelity"]["value"])

    def test_case_macro_denominators_and_qualification_alternatives(self):
        index = {"claims": [record(), record("r2")]}
        alternatives = case()
        alternatives["gold"]["claim_groups"][0]["any_of"].append("r2")
        alternatives["gold"]["evidence_groups"][0]["any_of"].append("r2-evidence-1")
        alternatives["gold"]["required_qualifications"][0]["claim_ids"].append("r2")
        alternatives["gold"]["relevance"]["r2"] = 3
        first = evaluation.score_case(alternatives, response(record("r2")), index)
        self.assertEqual(first["required_qualification_coverage"]["value"], 1)
        two_facets = case()
        two_facets["gold"]["claim_groups"].append({"any_of": ["r2"], "reason": "second facet"})
        two_facets["gold"]["evidence_groups"].append({"any_of": ["r2-evidence-1"], "reason": "second source"})
        second = evaluation.score_case(two_facets, response(record()), index)
        summary = evaluation.summarize([first, second])
        self.assertEqual(summary["recall"]["5"]["claim"], {"numerator": 1.5, "denominator": 2, "value": .75})
        self.assertEqual(summary["complete_evidence_coverage_at_5"]["value"], .5)

    def test_half_open_interval_and_offset(self):
        source = record()
        self.assertEqual(evaluation.applicability_errors(source, {"utc": "2000-01-01T01:00:00+01:00"}), [])
        self.assertEqual(evaluation.applicability_errors(source, {"utc": "2000-01-01T00:01:00Z"}), ["at-or-after-exclusive-end"])
        self.assertEqual(evaluation.applicability_errors(source, {"utc": "1999-12-31T23:59:59Z"}), ["before-inclusive-start"])

    def test_capability_is_not_epoch_coverage(self):
        source = record()
        source["applicability"]["time_basis"] = "model-capability"
        self.assertEqual(evaluation.applicability_errors(source, {"utc": "2026-01-01T00:00:00Z"}), [])
        self.assertEqual(evaluation.applicability_errors(source, {"mode": "now", "entity": "different"}), ["entity", "mode"])

    def test_dropped_evidence_gets_no_credit(self):
        source = record()
        output = response(source)
        output["results"][0]["evidence"][0]["excerpt"] = "changed"
        scored = evaluation.score_case(case(), output, {"claims": [source]})
        self.assertEqual(scored["recall"]["5"]["evidence"], 0)
        self.assertIn("metadata-loss", scored["failure_flags"])

    def test_returned_entity_corruption_cannot_pass_applicability(self):
        source = record()
        probe = case()
        probe["context"] = {"entity": "object"}
        output = response(source)
        output["results"][0]["entity_id"] = "different"
        scored = evaluation.score_case(probe, output, {"claims": [source]})
        self.assertEqual(scored["ranked_results"][0]["explicit_applicability_errors"], ["entity"])

    def test_dropped_limitation_and_missing_qualifications(self):
        source = record()
        output = response(source)
        del output["results"][0]["limitations"]
        scored = evaluation.score_case(case(), output, {"claims": [source]})
        self.assertEqual(scored["required_qualification_coverage"]["value"], 0)
        missing = evaluation.score_case(case(), response(), {"claims": [source]})
        self.assertEqual(missing["required_qualification_coverage"]["value"], 0)

    def test_no_evidence_probe_leakage_and_abstention(self):
        probe = case(["no-evidence"])
        for field in ("claim_groups", "evidence_groups", "required_qualifications"):
            probe["gold"][field] = []
        probe["gold"]["relevance"] = {}
        source = {"claims": [record()]}
        rejected = evaluation.score_case(probe, response(), source)
        self.assertTrue(rejected["no_evidence_probe_abstention"])
        self.assertIsNone(evaluation.summarize([rejected])["metadata_fidelity"]["value"])
        leaked = evaluation.score_case(probe, response(record()), source)
        self.assertFalse(leaked["no_evidence_probe_abstention"])
        self.assertIn("results-on-no-evidence-probe", leaked["failure_flags"])
        summary = evaluation.summarize([rejected, leaked])
        self.assertEqual(summary["no_evidence_probe_abstention"]["value"], .5)
        self.assertEqual(summary["no_evidence_probe_returned_records"], 1)

    def test_context_disclosure_requires_actual_evidence(self):
        source = {"claims": [record()]}
        self.assertFalse(evaluation.score_case(case(["needs-context"]), response(), source)["context_disclosure_proxy"])
        self.assertTrue(evaluation.score_case(case(["needs-context"]), response(record()), source)["context_disclosure_proxy"])

    def test_mode_clarification_is_not_a_temporal_proxy_failure_or_success(self):
        probe = case(["needs-context"])
        probe["gold"]["context_dimensions"] = ["mode"]
        scored = evaluation.score_case(probe, response(record()), {"claims": [record()]})
        self.assertIsNone(scored["context_disclosure_proxy"])
        self.assertEqual(scored["unassessed_context_dimensions"], ["mode"])
        self.assertFalse(scored["clarification_request"]["supported_by_baseline_api"])
        self.assertIsNone(scored["clarification_request"]["observed"])
        self.assertNotIn("context-disclosure-proxy-unmet", scored["failure_flags"])
        summary = evaluation.summarize([scored])
        self.assertIsNone(summary["context_disclosure_proxy"]["value"])
        self.assertEqual(summary["unassessed_context_dimension_cases"], {"mode": 1})

    def test_temporal_proxy_does_not_assess_other_missing_dimensions(self):
        probe = case(["needs-context"])
        probe["gold"]["context_dimensions"] = ["temporal-applicability", "site"]
        probe["gold"]["claim_groups"] = []
        scored = evaluation.score_case(probe, response(record()), {"claims": [record()]})
        self.assertTrue(scored["context_disclosure_proxy"])
        self.assertEqual(scored["unassessed_context_dimensions"], ["site"])

    def test_competing_hits_do_not_become_conflict_detection(self):
        probe = case(["conflict-unresolved"])
        probe["gold"]["claim_groups"].append({"any_of": ["r2"], "reason": "competing"})
        probe["gold"]["evidence_groups"].append({"any_of": ["r2-evidence-1"], "reason": "competing source"})
        probe["gold"]["relevance"]["r2"] = 3
        scored = evaluation.score_case(probe, response(record(), record("r2")), {"claims": [record(), record("r2")]})
        self.assertTrue(scored["conflict_evidence_complete"])
        self.assertIsNone(scored["explicit_conflict_signal"]["observed"])
        self.assertFalse(scored["explicit_conflict_signal"]["supported_by_baseline_api"])

    def test_conflict_evidence_coverage_is_separate_from_qualification_loss(self):
        probe = case(["conflict-unresolved"])
        source = record()
        output = response(source)
        del output["results"][0]["limitations"]
        scored = evaluation.score_case(probe, output, {"claims": [source]})
        self.assertTrue(scored["conflict_evidence_complete"])
        self.assertEqual(scored["required_qualification_coverage"]["value"], 0)
        self.assertIsNone(scored["explicit_conflict_signal"]["observed"])

    def test_revision_error_is_separate_from_time_filter(self):
        probe = case()
        probe["gold"]["forbidden_claim_ids"] = ["r2"]
        scored = evaluation.score_case(probe, response(record("r2")), {"claims": [record(), record("r2")]})
        summary = evaluation.summarize([scored])
        self.assertEqual(summary["explicit_applicability_error_records"]["value"], 0)
        self.assertEqual(summary["gold_exclusion_records"]["value"], 1)
        self.assertIn("gold-exclusion-violation", scored["failure_flags"])

    def test_schema_rejects_excluded_facets_and_unknown_ids(self):
        probe = case()
        indices = {"production": {"claims": [record()]}}
        evaluation.validate_cases([probe], indices)
        probe["gold"]["forbidden_claim_ids"] = ["r1"]
        with self.assertRaisesRegex(ValueError, "excluded claim cannot satisfy a required facet"):
            evaluation.validate_cases([probe], indices)
        probe["gold"]["forbidden_claim_ids"] = ["missing"]
        with self.assertRaisesRegex(ValueError, "unknown judged claim"):
            evaluation.validate_cases([probe], indices)

    def test_contextual_relevance_is_separate_from_gold_exclusion(self):
        probe = case()
        probe["gold"]["relevance"]["r2"] = 1
        probe["gold"]["forbidden_claim_ids"] = ["r2"]
        index = {"claims": [record(), record("r2")]}
        evaluation.validate_cases([probe], {"production": index})
        scored = evaluation.score_case(probe, response(record("r2")), index)
        self.assertEqual(scored["ranking_at_5"]["mrr"], 1)
        self.assertEqual(scored["recall"]["5"]["claim"], 0)
        self.assertTrue(scored["ranked_results"][0]["gold_excluded"])
        probe["gold"]["evidence_groups"][0]["any_of"].append("r2-evidence-1")
        with self.assertRaisesRegex(ValueError, "excluded claim cannot satisfy a required facet"):
            evaluation.validate_cases([probe], {"production": index})

    def test_context_dimensions_and_integer_grades_are_validated(self):
        probe = case(["needs-context"])
        indices = {"production": {"claims": [record()]}}
        evaluation.validate_cases([probe], indices)
        probe["gold"]["context_dimensions"] = []
        with self.assertRaisesRegex(ValueError, "context dimensions must identify"):
            evaluation.validate_cases([probe], indices)
        probe["gold"]["context_dimensions"] = ["mode", "mode"]
        with self.assertRaisesRegex(ValueError, "invalid context dimensions"):
            evaluation.validate_cases([probe], indices)
        probe["gold"]["context_dimensions"] = ["mode"]
        probe["gold"]["relevance"]["r1"] = 1.0
        with self.assertRaisesRegex(ValueError, "invalid relevance grade"):
            evaluation.validate_cases([probe], indices)

    def test_synthetic_exact_subexcerpt_and_pointer_are_retained(self):
        source = {"records": {"toy": {"summary": "The retained toy excerpt.", "value": 4}}}
        evidence = {"path": "evals/retrieval-v1/synthetic-source.json", "sha256": "a" * 64,
                    "kind": "json-pointer", "locator": "/records/toy", "excerpt": "The retained toy excerpt."}
        index = {"claims": [{"evidence": [evidence]}]}
        evaluation.verify_synthetic_sources(index, source, "a" * 64)
        evidence["locator"] = ""
        evaluation.verify_synthetic_sources(index, source, "a" * 64)
        evidence["excerpt"] = "Invented replacement"
        with self.assertRaisesRegex(ValueError, "excerpt differs"):
            evaluation.verify_synthetic_sources(index, source, "a" * 64)
        with self.assertRaisesRegex(ValueError, "retained fictional source bytes"):
            evaluation.verify_synthetic_sources(index, source, "b" * 64)
        evidence["locator"] = "/records/missing"
        with self.assertRaisesRegex(ValueError, "unresolved synthetic JSON pointer"):
            evaluation.verify_synthetic_sources(index, source, "a" * 64)

    def test_baseline_tampering_fails_before_scoring(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            (root / evaluation.DIRECTORY).mkdir(parents=True)
            target = root / "retained.txt"
            target.write_text("original")
            baseline = {"files": {"retained.txt": evaluation.digest(target)}}
            (root / evaluation.DIRECTORY / "baseline.json").write_text(json.dumps(baseline))
            target.write_text("altered")
            with self.assertRaisesRegex(ValueError, "frozen baseline changed"):
                evaluation.load_inputs(root)

    def test_manifest_cannot_omit_required_frozen_inputs(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            (root / evaluation.DIRECTORY).mkdir(parents=True)
            (root / evaluation.DIRECTORY / "baseline.json").write_text(json.dumps({"files": {}}))
            with self.assertRaisesRegex(ValueError, "baseline manifest omits"):
                evaluation.load_inputs(root)
            baseline_files = {}
            for path in evaluation.BASELINE_PATHS:
                target = root / path
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text("")
                baseline_files[path] = evaluation.digest(target)
            baseline = {"files": baseline_files, "development_fixture_count": 0}
            (root / evaluation.DIRECTORY / "baseline.json").write_text(json.dumps(baseline))
            (root / evaluation.DIRECTORY / "freeze.json").write_text(json.dumps({"files": {}}))
            with self.assertRaisesRegex(ValueError, "freeze manifest omits"):
                evaluation.load_inputs(root)
            frozen = root / "frozen-gold.txt"
            frozen.write_text("unmodified gold")
            freeze = {"files": {"frozen-gold.txt": evaluation.digest(frozen)}}
            (root / evaluation.DIRECTORY / "freeze.json").write_text(json.dumps(freeze))
            frozen.write_text("changed gold")
            with self.assertRaisesRegex(ValueError, "adjudicated frozen input changed"):
                evaluation.load_inputs(root)

    def test_freeze_commit_authenticates_bytes_and_is_required_locally(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            def git(*args):
                return subprocess.run(["git", *args], cwd=root, check=True, capture_output=True).stdout.decode().strip()
            git("init", "-q")
            git("config", "user.name", "Evaluator unit test")
            git("config", "user.email", "unit@example.test")
            target = root / "frozen.txt"
            target.write_text("committed bytes")
            git("add", "frozen.txt")
            git("commit", "-qm", "Toy freeze")
            commit = git("rev-parse", "HEAD")
            evaluation.verify_committed_inputs(root, commit, ["frozen.txt"])
            target.write_text("different bytes")
            with self.assertRaisesRegex(ValueError, "does not contain current frozen bytes"):
                evaluation.verify_committed_inputs(root, commit, ["frozen.txt"])
            with self.assertRaisesRegex(ValueError, "commit is unavailable locally"):
                evaluation.verify_committed_inputs(root, "0" * 40, ["frozen.txt"])
            with self.assertRaisesRegex(ValueError, "full immutable"):
                evaluation.verify_committed_inputs(root, commit[:7], ["frozen.txt"])

    def test_evaluate_authenticates_freeze_before_any_search(self):
        baseline = {"files": {"baseline-input": "a" * 64}}
        freeze = {"files": {"gold-input": "b" * 64}}
        with patch.object(evaluation, "load_inputs", return_value=(baseline, freeze, [case()], {})), \
             patch.object(evaluation, "verify_committed_inputs", side_effect=ValueError("stop before scoring")) as verify, \
             patch.object(evaluation.retrieval, "search") as search:
            with self.assertRaisesRegex(ValueError, "stop before scoring"):
                evaluation.evaluate(Path("."), "a" * 40)
        self.assertEqual(verify.call_args.args[2], {"baseline-input", "gold-input", "evals/retrieval-v1/freeze.json"})
        search.assert_not_called()


if __name__ == "__main__":
    unittest.main()
