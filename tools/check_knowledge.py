"""Verify the reviewed graph's evidence, provenance, portability and publication."""

from copy import deepcopy
import hashlib
import json
from pathlib import Path
import shutil
import tempfile
import unittest

import build_knowledge as knowledge
import build_metadata as metadata
from check_publication import verify_links


class KnowledgeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.document = json.loads((knowledge.ROOT / knowledge.CLAIMS).read_text())
        cls.outputs = knowledge.build()
        cls.manifest = json.loads(cls.outputs["knowledge/manifest.json"])
        cls.index = json.loads(cls.outputs["knowledge/search-index.json"])
        cls.graph = json.loads(cls.outputs["knowledge/graph.jsonld"])

    def test_exact_evidence_is_pinned_and_claims_are_complete(self):
        catalogue = knowledge.validate(self.document)
        self.assertEqual(len(self.index["claims"]), self.manifest["counts"]["claims"])
        for claim in self.index["claims"]:
            self.assertTrue(claim["limitations"])
            self.assertTrue(claim["uncertainty"]["note"])
            for evidence in claim["evidence"]:
                self.assertEqual({row["id"] for row in evidence["source_urls"]}, set(evidence["source_ids"]))
                self.assertIn(self.document["reviewed_against"], evidence["url"])
                self.assertTrue(set(evidence["source_ids"]) <= catalogue.keys())

    def test_hash_change_requires_review_even_if_excerpt_survives(self):
        evidence = self.document["claims"][0]["evidence"][0]
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            path = root / evidence["path"]
            path.parent.mkdir(parents=True)
            path.write_bytes((knowledge.ROOT / evidence["path"]).read_bytes() + b"\n")
            with self.assertRaisesRegex(ValueError, "Evidence changed"):
                knowledge.evidence_text(evidence, root)

    def test_invalid_claim_references_and_excerpt_fail(self):
        for field in ("entity_id", "related_claims"):
            document = deepcopy(self.document)
            document["claims"][0][field] = ["not-an-id"] if field == "related_claims" else "not-an-id"
            with self.assertRaises(ValueError):
                knowledge.validate(document)
        document = deepcopy(self.document)
        document["claims"][0]["evidence"][0]["excerpt"] = "An unsupported statement absent from the source."
        with self.assertRaisesRegex(ValueError, "Excerpt"):
            knowledge.validate(document)
        document = deepcopy(self.document)
        document["claims"][0]["evidence"][0]["source_ids"] = ["invented-source"]
        with self.assertRaisesRegex(ValueError, "source ID"):
            knowledge.validate(document)

    def test_generated_inputs_are_rejected_before_hash_checks(self):
        evidence = deepcopy(self.document["claims"][0]["evidence"][0])
        for path in ("knowledge/search-index.json", "data/metadata/sources.json",
                     "data/metadata/assumptions.json", "ro-crate-metadata.json",
                     "llms.txt", "sitemap.xml", "CITATION.cff", knowledge.CLAIMS):
            evidence["path"] = path
            with self.subTest(path=path), self.assertRaisesRegex(ValueError, "provenance cycle"):
                knowledge.evidence_text(evidence)

    def test_interval_and_missing_status_errors_are_explicit(self):
        document = deepcopy(self.document)
        claim = next(row for row in document["claims"] if row["applicability"]["valid_from"])
        claim["applicability"]["valid_until"] = claim["applicability"]["valid_from"]
        with self.assertRaisesRegex(ValueError, "nonempty"):
            knowledge.validate(document)
        document = deepcopy(self.document)
        del document["claims"][0]["uncertainty"]
        with self.assertRaisesRegex(ValueError, "missing fields"):
            knowledge.validate(document)
        with self.assertRaises(ValueError):
            knowledge.timestamp("1969-07-21T18:00:00")

    def test_graph_semantic_links_are_described_and_terms_mapped(self):
        context = self.graph["@context"]
        nodes = {node["@id"]: node for node in self.graph["@graph"]}
        self.assertEqual(len(nodes), len(self.graph["@graph"]))
        for node in nodes.values():
            for key, value in node.items():
                if key.startswith("@"):
                    continue
                self.assertIn(key, context)
                definition = context[key]
                if isinstance(definition, dict) and definition.get("@type") == "@id" and key != "versionUrl":
                    for target in value if isinstance(value, list) else [value]:
                        self.assertIn(target, nodes, (node["@id"], key, target))
        for claim in self.index["claims"]:
            node = nodes[claim["url"]]
            self.assertEqual(node["uncertaintyStatus"], claim["uncertainty"]["status"])
            self.assertEqual(node["limitations"], claim["limitations"])
            self.assertEqual(nodes[node["scope"]]["timeBasis"], claim["applicability"]["time_basis"])

    def test_build_works_from_only_declared_inputs_without_git_or_exports(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            for record in self.manifest["inputs"]:
                destination = root / record["path"]
                destination.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(knowledge.ROOT / record["path"], destination)
            self.assertFalse((root / ".git").exists())
            self.assertFalse((root / "knowledge").exists())
            self.assertEqual(knowledge.build(root), self.outputs)

    def test_outputs_have_declared_hashes_and_all_representations(self):
        for record in self.manifest["outputs"]:
            self.assertEqual(hashlib.sha256(self.outputs[record["path"]]).hexdigest(), record["sha256"])
        for resource in self.manifest["resources"]:
            for key in ("html", "json", "markdown"):
                self.assertIn(resource[key], self.outputs)
            entity = json.loads(self.outputs[resource["json"]])
            self.assertEqual({row["id"] for row in entity["claims"]}, set(resource["claim_ids"]))
            for claim in entity["claims"]:
                self.assertIn('id="' + claim["id"] + '"', self.outputs[resource["html"]].decode())

    def test_fair_lineage_and_generated_source_exclusion(self):
        products = metadata.build()
        crate = {node["@id"]: node for node in json.loads(products["ro-crate-metadata.json"])["@graph"]}
        inventory = {row["path"]: row for row in json.loads(products["data/metadata/inventory.json"])["records"]}
        self.assertTrue(self.outputs.keys() <= crate.keys())
        self.assertTrue(self.outputs.keys() <= inventory.keys())
        self.assertEqual(inventory["knowledge/graph.jsonld"]["media_type"], "application/ld+json")
        dependencies = {row["@id"] for row in crate["knowledge/graph.jsonld"]["isBasedOn"]}
        self.assertTrue({row["path"] for row in self.manifest["inputs"]} <= dependencies)
        self.assertNotIn("knowledge/graph.jsonld", dependencies)
        sources = json.loads(products["data/metadata/sources.json"])
        for source in sources["records"]:
            for occurrence in source["occurrences"]:
                self.assertFalse(occurrence["path"].startswith(("knowledge/", "evals/")))
                self.assertNotIn(occurrence["path"], {"llms.txt", "sitemap.xml"})

    def test_published_internal_links_and_fragment_targets_resolve(self):
        verify_links()


if __name__ == "__main__":
    unittest.main()
