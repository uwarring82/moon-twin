"""Offline retrieval regressions using synthetic records, not a held-out evaluation."""

from copy import deepcopy
import io
import json
from pathlib import Path
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout

import query_knowledge as retrieval


def claim(identifier="flag-after", entity="apollo11-flag", **changes):
    record = {
        "id": identifier, "entity_id": entity, "entity_name": "Apollo 11 flag",
        "aliases": ["US flag"], "title": "Flag retained, later pose unresolved",
        "statement": "The flag was left behind. Its later upright pose is unresolved.",
        "keywords": ["flag", "upright", "pose"], "evidence_type": "reconstructed",
        "assessment": {"status": "supported-with-limitations"},
        "applicability": {"site": "Apollo 11", "valid_from": "1969-07-21T17:54:00.790Z", "valid_until": None,
                          "time_basis": "historical-state", "modes": ["replay", "now"],
                          "note": "The beginning uses an explicit departure proxy; later pose is unresolved."},
        "uncertainty": {"status": "unknown", "note": "No quantitative uncertainty or present pose is established."},
        "limitations": ["Physical presence does not establish an upright pose."],
        "evidence": [{"path": f"synthetic/{identifier}.json", "kind": "json", "locator": "/state",
                      "sha256": "a" * 64, "excerpt": "flag evidence", "source_ids": ["synthetic-source"],
                      "relation": "supports", "url": f"https://example.test/{identifier}.json",
                      "source_urls": ["https://example.test/primary-record"]}],
        "related_claims": [], "url": f"https://example.test/flag.html#{identifier}",
    }
    record.update(changes)
    return record


def index(*claims):
    return {"schema_version": "0.1", "snapshot_id": "synthetic-development-fixture", "scope": "Synthetic tests only",
            "claims": list(claims or [claim()])}


class RetrievalTests(unittest.TestCase):
    def test_entity_filter_preserves_each_sites_evidence(self):
        records = []
        for site in ('apollo11', 'change-4', 'chandrayaan-3', 'luna-17'):
            record = claim(identifier=site + '-claim', entity=site + '-entity')
            record['applicability']['site'] = site
            record['evidence'][0]['citation'] = 'Synthetic citation for ' + site
            record['evidence'][0]['excerpt_locator'] = 'Test page 2'
            records.append(record)
        source = index(*records)
        for record in records:
            result = retrieval.search(source, 'flag', entity=record['entity_id'])
            self.assertEqual([row['id'] for row in result['results']], [record['id']])
            self.assertEqual(result['results'][0]['evidence'], record['evidence'])

    def test_inclusive_start_exclusive_end_and_no_other_evidence_leak(self):
        before = claim("flag-before")
        before["applicability"].update(valid_from="1969-07-21T03:00:00Z", valid_until="1969-07-21T17:54:00.790Z")
        source = index(before, claim())
        selected = retrieval.search(source, "Is the flag still standing?", utc="1969-07-21T17:54:00.790Z", mode="replay")
        self.assertEqual([row["id"] for row in selected["results"]], ["flag-after"])
        self.assertNotIn("flag-before.json", json.dumps(selected))
        just_before = retrieval.search(source, "flag", utc="1969-07-21T17:54:00.789Z")
        self.assertEqual([row["id"] for row in just_before["results"]], ["flag-before"])
        absent = retrieval.search(source, "flag", utc="1968-01-01T00:00:00Z")
        self.assertEqual(absent["status"], "no-match")
        self.assertEqual(absent["results"], [])

    def test_observation_coverage_is_not_extrapolated(self):
        sample = claim("artemis-coverage", entity="artemis-p1", entity_name="ARTEMIS P1",
                       title="ARTEMIS archived field interval", statement="Archived magnetic field coverage.",
                       aliases=[], keywords=["ARTEMIS", "magnetic", "field"])
        sample["applicability"].update(time_basis="observation-coverage", valid_from="2025-03-14T06:58:00Z",
                                       valid_until="2025-03-14T07:00:00Z", modes=["replay"])
        source = index(sample)
        self.assertEqual(retrieval.search(source, "ARTEMIS", utc="2025-03-14T06:58:00Z")["status"], "results")
        self.assertEqual(retrieval.search(source, "ARTEMIS", utc="2025-03-14T07:00:00Z")["status"], "no-match")
        self.assertEqual(retrieval.search(source, "ARTEMIS", utc="1969-07-21T18:00:00Z")["status"], "no-match")

    def test_unknown_uncertainty_limitations_and_evidence_travel_together(self):
        source = index()
        original = deepcopy(source)
        result = retrieval.search(source, "flag", utc="2026-12-12T12:00:00Z")["results"][0]
        for key in ("evidence", "uncertainty", "limitations", "assessment", "applicability"):
            self.assertEqual(result[key], source["claims"][0][key])
        self.assertEqual(result["applicability_status"], "partly-specified")
        result["evidence"][0]["excerpt"] = "caller edit"
        self.assertEqual(source, original)

    def test_unknown_applicability_remains_visible(self):
        unknown = claim()
        unknown["applicability"].update(valid_from=None, valid_until=None)
        result = retrieval.search(index(unknown), "flag", utc="2026-12-12T12:00:00Z")["results"][0]
        self.assertEqual(result["applicability_status"], "unknown")
        self.assertIn("No time boundaries are known", result["applicability_reason"])

    def test_capability_is_not_a_measurement_at_an_arbitrary_epoch(self):
        capability = claim("flag-capability")
        capability["applicability"].update(time_basis="model-capability", valid_from=None, valid_until=None)
        result = retrieval.search(index(capability), "flag", utc="1900-01-01T00:00:00Z")["results"][0]
        self.assertEqual(result["applicability_status"], "model-capability")
        self.assertIn("not a measurement", result["applicability_reason"])

    def test_exact_entity_and_mode_filters(self):
        source = index(claim(), claim("other-flag", entity="other-flag"))
        selected = retrieval.search(source, "flag", entity="apollo11-flag", mode="replay")
        self.assertEqual([row["entity_id"] for row in selected["results"]], ["apollo11-flag"])
        self.assertEqual(retrieval.search(source, "flag", mode="sandbox")["status"], "no-match")
        with self.assertRaisesRegex(ValueError, "exact entity_id"):
            retrieval.search(source, "flag", entity="Apollo 11 flag")
        for bad in ("historical", [], 4):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                retrieval.search(source, "flag", mode=bad)

    def test_unrelated_question_and_stopwords_do_not_match(self):
        for query in ("What is the capital of Peru?", "What is it?", "...?!"):
            with self.subTest(query=query):
                result = retrieval.search(index(), query)
                self.assertEqual(result["status"], "no-match")
                self.assertEqual(result["results"], [])
        incidental = claim()
        incidental["limitations"].append("This note mentions Peru, but it is not indexed scientific content.")
        incidental["evidence"][0]["excerpt"] += " Peru"
        self.assertEqual(retrieval.search(index(incidental), "Peru")["status"], "no-match")

    def test_incidental_single_domain_word_does_not_override_an_unrelated_query(self):
        record = claim(statement="The flag remained on the Moon.")
        self.assertEqual(retrieval.search(index(record), "What is the football score on the Moon?")["status"], "no-match")
        record = claim(title="Surface temperature", statement="The temperature is uncalibrated.",
                       entity_name="Surface gauge", aliases=[], keywords=["temperature"])
        self.assertEqual(retrieval.search(index(record), "What is the temperature on Mars?")["status"], "no-match")

    def test_timezone_validation_and_equivalent_offsets(self):
        for timestamp in ("1969-07-21T17:54:00.790", "1969-07-21", "not-a-date", "1969-02-31T12:00:00Z"):
            with self.subTest(timestamp=timestamp), self.assertRaises(ValueError):
                retrieval.search(index(), "flag", utc=timestamp)
        offset = retrieval.search(index(), "flag", utc="1969-07-21T18:54:00.790+01:00")
        utc = retrieval.search(index(), "flag", utc="1969-07-21T17:54:00.790Z")
        self.assertEqual(offset, utc)

    def test_empty_query_and_invalid_limit_fail(self):
        for query in ("", " \n", None, 2):
            with self.subTest(query=query), self.assertRaises(ValueError):
                retrieval.search(index(), query)
        for limit in (0, -1, 1.5, True, "5"):
            with self.subTest(limit=limit), self.assertRaises(ValueError):
                retrieval.search(index(), "flag", limit=limit)

    def test_deterministic_ties_and_limit(self):
        a, b = claim("a"), claim("b")
        left = retrieval.search(index(b, a), "flag", limit=1)
        right = retrieval.search(index(a, b), "flag", limit=1)
        self.assertEqual(left, right)
        self.assertEqual(left["results"][0]["id"], "a")

    def test_malformed_index_fails_before_filtering(self):
        variants = []
        bad = index()
        del bad["claims"][0]["uncertainty"]
        variants.append(bad)
        bad = index()
        bad["claims"][0]["evidence"] = []
        variants.append(bad)
        bad = index()
        bad["claims"][0]["applicability"]["valid_from"] = "1969-07-21T00:00:00"
        variants.append(bad)
        bad = index()
        bad["claims"][0]["applicability"]["valid_until"] = bad["claims"][0]["applicability"]["valid_from"]
        variants.append(bad)
        variants.append(index(claim(), claim()))
        for source in variants:
            with self.subTest(source=source), self.assertRaises(ValueError):
                retrieval.search(source, "Peru")

    def test_cli_json_success_and_explicit_error(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "index.json"
            path.write_text(json.dumps(index()), encoding="utf-8")
            output, error = io.StringIO(), io.StringIO()
            with redirect_stdout(output), redirect_stderr(error):
                status = retrieval.main(["Is the flag still standing?", "--index", str(path), "--entity", "apollo11-flag"])
            self.assertEqual(status, 0)
            self.assertEqual(json.loads(output.getvalue())["status"], "results")
            self.assertEqual(error.getvalue(), "")
            with redirect_stderr(error):
                status = retrieval.main(["flag", "--index", str(path), "--utc", "1969-07-21"])
            self.assertEqual(status, 2)
            self.assertEqual(json.loads(error.getvalue())["status"], "error")
            path.write_text('{"claims": [], "claims": []}', encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "duplicate JSON key"):
                retrieval.load_index(path)


class MissionQuestionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.index = retrieval.load_index(retrieval.DEFAULT_INDEX)

    def test_distance_and_touchdown(self):
        for question, identifier in [
            ("How far did Lunokhod 1 travel?", "l17-traverse-lengths"),
            ("When did Vikram land?", "ch3-touchdown-time-disagreement"),
        ]:
            with self.subTest(question=question):
                result = retrieval.search(self.index, question, limit=1)
                claim = result["results"][0]
                self.assertEqual(claim["id"], identifier)
                self.assertIn("review_status", claim)
                self.assertNotIn("reviewed summaries", result["context"]["scope"].lower())

    def test_photograph_returns_exhibit_with_source_and_filtered_claim(self):
        question = "photograph of Yutu-2"
        result = retrieval.search(self.index, question, limit=1)
        item = result["artifact_results"][0]
        self.assertIn("site=change-4&artifact=rover", item["url"])
        self.assertTrue(item["source"].startswith("https://"))
        self.assertIn(result["results"][0]["id"], item["claim_ids"])
        self.assertEqual(retrieval.search(self.index, question, entity="apollo11-flag")["artifact_results"], [])


class DevelopmentQuestionTests(unittest.TestCase):
    """Curated development examples: these results are not held-out accuracy."""

    @classmethod
    def setUpClass(cls):
        cls.index = retrieval.load_index(retrieval.DEFAULT_INDEX)
        # These curated questions measure the original Apollo 11 corpus. New site
        # vocabulary should not change its lexical ranking regression baseline.
        cls.index['claims'] = [row for row in cls.index['claims']
                               if row['applicability']['site'] == 'apollo11']
        cls.cases = [json.loads(line) for line in (retrieval.ROOT / "evals/knowledge-qa.jsonl").read_text(encoding="utf-8").splitlines()
                     if line.strip()]

    def test_development_questions_keep_expected_resources_and_complete_evidence(self):
        self.assertTrue(12 <= len(self.cases) <= 18)
        self.assertEqual(len({case["id"] for case in self.cases}), len(self.cases))
        originals = {claim["id"]: claim for claim in self.index["claims"]}
        for case in self.cases:
            with self.subTest(case=case["id"]):
                self.assertEqual(case["split"], "development")
                result = retrieval.search(self.index, case["question"], **case["context"])
                ids = [row["id"] for row in result["results"]]
                self.assertEqual(result["status"], case["expected_status"])
                self.assertTrue(set(case["required_top_k"]) <= set(ids[:case["k"]]), ids)
                self.assertFalse(set(case["must_not_return"]) & set(ids), ids)
                self.assertTrue(result["coverage_note"].startswith(self.index["coverage_note"]))
                for row in result["results"]:
                    for key in ("evidence", "uncertainty", "limitations", "assessment", "applicability"):
                        self.assertEqual(row[key], originals[row["id"]][key])

    def test_unfiltered_question_and_unspecified_time_are_explicit(self):
        rocks = retrieval.search(self.index, "Are the rocks measured or illustrative?")
        self.assertEqual(rocks["results"][0]["id"], "a11-rocks-illustrative")
        flags = retrieval.search(self.index, "Is the flag still standing?", entity="apollo11-flag")
        self.assertIsNone(flags["context"]["utc"])
        self.assertTrue(all(row["applicability_status"] == "not-evaluated" for row in flags["results"]))
        self.assertTrue(any(row["id"] == "a11-flag-pose-unresolved" for row in flags["results"]))
        for question in ("What is the temperature on Mars?", "What is the football score on the Moon?"):
            with self.subTest(question=question):
                self.assertEqual(retrieval.search(self.index, question)["status"], "no-match")


if __name__ == "__main__":
    unittest.main()
