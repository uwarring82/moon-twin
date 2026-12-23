"""Verify the knowledge graph's evidence, provenance, portability and publication."""

from copy import deepcopy
import hashlib
import json
from pathlib import Path
import shutil
import tempfile
import unittest
from xml.etree import ElementTree

import build_knowledge as knowledge
import build_metadata as metadata
from check_publication import verify_links


class MultiSiteTests(unittest.TestCase):
    """Synthetic records exercise collection rules without scientific fixtures."""

    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        source = Path(__file__).resolve().parent
        schema = knowledge.ROOT / knowledge.SCHEMA
        if not schema.is_file():
            schema = source / knowledge.SCHEMA
        self.write(knowledge.SCHEMA, schema.read_bytes())
        context = knowledge.ROOT / knowledge.CONTEXT
        if not context.is_file():
            context = source / 'knowledge/context.jsonld'
        self.write(knowledge.CONTEXT, context.read_bytes())
        self.write('data/sources.tsv', b'id\turl\tproduct\nfixture\thttps://example.test/source\tTest source\n')
        for producer in knowledge.PRODUCERS:
            path = knowledge.ROOT / producer
            if not path.is_file():
                path = source / Path(producer).name
            self.write(producer, path.read_bytes())
        self.documents = {}
        for number, site in enumerate(('apollo11', 'change-4', 'chandrayaan-3', 'luna-17'), 1):
            evidence_path = f'data/sites/{site}/evidence/fixture.json'
            self.write(evidence_path, knowledge.encoded({
                'source_id': 'fixture', 'citation': 'Synthetic citation',
                'url': 'https://example.test/source', 'retrieved_sha256': '0' * 64,
                'rights_note': 'Test only',
                'excerpts': [{'id': 'test', 'locator': 'Test page 2', 'quote': 'Fixture quote'}],
            }))
            entity_id = site + '-entity'
            document = {
                'schema_version': '0.1.0', 'reviewed_against': str(number) * 40,
                'scope': site + ' synthetic test scope',
                'entities': [{'id': entity_id, 'name': site, 'description': 'Test entity', 'aliases': []}],
                'claims': [{
                    'id': site + '-claim', 'entity_id': entity_id, 'title': 'Test claim',
                    'review_status': {'state': 'human-review-pending', 'reviewer': None, 'date': None},
                    'statement': 'Synthetic statement', 'keywords': ['fixture'],
                    'evidence_type': 'project-status', 'assessment': 'source-linked',
                    'applicability': {'site': site, 'valid_from': None, 'valid_until': None,
                                      'time_basis': 'unspecified', 'modes': ['now'], 'note': 'Test only'},
                    'uncertainty': {'status': 'unknown', 'note': 'Test only'},
                    'limitations': ['Test only'], 'related_claims': [],
                    'evidence': [{'path': evidence_path, 'kind': 'json-pointer',
                                  'locator': '/excerpts/0/quote', 'sha256': knowledge.digest(self.root / evidence_path),
                                  'excerpt': 'Fixture quote', 'source_ids': ['fixture'], 'relation': 'supports'}],
                }],
            }
            self.documents[site] = document
            self.save(site)

    def write(self, name, content):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(content)

    def save(self, site):
        self.write(f'data/knowledge/{site}.json', knowledge.encoded(self.documents[site]))

    def test_collection_and_single_document_build_are_deterministic(self):
        outputs = knowledge.build(self.root)
        self.assertEqual(outputs, knowledge.build(self.root))
        manifest = json.loads(outputs['knowledge/manifest.json'])
        self.assertEqual(manifest['counts'], {'entities': 4, 'claims': 4})
        for resource in manifest['resources']:
            site = resource['site']
            claim = json.loads(outputs[resource['json']])['claims'][0]
            self.assertIn(self.documents[site]['reviewed_against'], claim['evidence'][0]['url'])
            self.assertEqual(claim['document_scope'], self.documents[site]['scope'])
            for kind in ('html', 'markdown'):
                self.assertIn(b'Synthetic citation', outputs[resource[kind]])
                self.assertIn(b'Test page 2', outputs[resource[kind]])
            self.assertIn(('<h2>' + site + '</h2>').encode(), outputs['knowledge/index.html'])
        block = '<!-- evidence:change-4 --><!-- /evidence:change-4 -->'
        resources = [row for row in manifest['resources'] if row['site'] == 'change-4']
        linked = knowledge.site_links(block, resources)
        self.assertIn('../knowledge/entities/change-4-entity.html', linked)
        self.assertNotIn('apollo11-entity', linked)
        self.assertEqual(linked, knowledge.site_links(linked, resources))
        for site in ('change-4', 'chandrayaan-3', 'luna-17'):
            (self.root / f'data/knowledge/{site}.json').unlink()
        single = json.loads(knowledge.build(self.root)['knowledge/manifest.json'])
        self.assertEqual(single['counts'], {'entities': 1, 'claims': 1})

    def test_duplicate_ids_across_documents(self):
        for kind in ('entities', 'claims'):
            with self.subTest(kind=kind):
                doc = self.documents['change-4']
                original = deepcopy(doc)
                doc[kind][0]['id'] = self.documents['apollo11'][kind][0]['id']
                if kind == 'entities':
                    doc['claims'][0]['entity_id'] = doc[kind][0]['id']
                self.save('change-4')
                with self.assertRaisesRegex(ValueError, 'Duplicate'):
                    knowledge.build(self.root)
                self.documents['change-4'] = original
                self.save('change-4')

    def test_site_mismatch(self):
        self.documents['change-4']['claims'][0]['applicability']['site'] = 'apollo11'
        self.save('change-4')
        with self.assertRaisesRegex(ValueError, 'site mismatch'):
            knowledge.build(self.root)

    def test_review_and_source_revisions_are_independent(self):
        claim = self.documents['change-4']['claims'][0]
        claim['evidence'][0]['source_commit'] = 'f' * 40
        claim['review_status'].update(state='human-reviewed', reviewer='Test reviewer', date='2026-03-19')
        self.save('change-4')
        outputs = knowledge.build(self.root)
        results = json.loads(outputs['knowledge/search-index.json'])['claims']
        result = next(c for c in results if c['id'] == claim['id'])
        self.assertIn('f' * 40, result['evidence'][0]['url'])
        self.assertIn('Test reviewer', result['review_note'])
        self.assertIn('2026-03-19', result['review_note'])
        self.assertNotIn(claim['id'], outputs[knowledge.QUEUE].decode())
        for extension in ('html', 'md'):
            page = outputs['knowledge/entities/change-4-entity.' + extension].decode()
            self.assertIn(result['review_note'], page)
            self.assertNotIn('human review is pending', page)

    def test_missing_or_inconsistent_review_fields_are_rejected(self):
        claim = self.documents['change-4']['claims'][0]
        for status in [
            {'state': 'human-reviewed', 'reviewer': None, 'date': None},
            {'state': 'human-reviewed', 'reviewer': '  ', 'date': '2026-03-19'},
            {'state': 'human-reviewed', 'reviewer': 'R', 'date': '2026-02-29'},
            {'state': 'human-review-pending', 'reviewer': 'R', 'date': None},
            {'state': 'human-review-pending', 'reviewer': None, 'date': '2026-03-19'},
            {'state': 'not-recorded', 'reviewer': None, 'date': None},
            {'state': 'reviewed', 'reviewer': None, 'date': None}, None,
        ]:
            if status is None:
                del claim['review_status']
            else:
                claim['review_status'] = status
            self.save('change-4')
            with self.subTest(status=status), self.assertRaises(ValueError):
                knowledge.build(self.root)

    def test_prose_cannot_override_pending_review(self):
        doc = self.documents['change-4']
        for target, key in [(doc, 'scope'), (doc['claims'][0]['applicability'], 'note')]:
            original = target[key]
            target[key] = "Reviewed summary of the cited publications."
            self.save('change-4')
            with self.subTest(key=key), self.assertRaisesRegex(ValueError, 'review_status'):
                knowledge.build(self.root)
            target[key] = original

    def test_evidence_url_mismatch(self):
        self.write('data/sources.tsv', b'id\turl\tproduct\nfixture\thttps://example.test/other\tTest\n')
        with self.assertRaisesRegex(ValueError, 'URL mismatch'):
            knowledge.build(self.root)

    def test_evidence_source_membership(self):
        self.documents['change-4']['claims'][0]['evidence'][0]['source_ids'] = []
        self.save('change-4')
        with self.assertRaisesRegex(ValueError, 'source_id'):
            knowledge.build(self.root)

    def test_empty_evidence_is_rejected(self):
        self.documents['change-4']['claims'][0]['evidence'] = []
        self.save('change-4')
        with self.assertRaises(ValueError):
            knowledge.build(self.root)


class KnowledgeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.documents = knowledge.load_documents()
        cls.document = cls.documents['apollo11']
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
                document = self.documents[claim["applicability"]["site"]]
                self.assertIn(evidence.get("source_commit", document["reviewed_against"]), evidence["url"])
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
            self.assertEqual(node["reviewStatus"], claim["review_status"]["state"])
            self.assertEqual(node["reviewNote"], claim["review_note"])
            self.assertEqual(node["reviewDate"], claim["review_status"]["date"])
            self.assertEqual(node["reviewer"], claim["review_status"]["reviewer"])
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

    def test_discovery_links_cover_the_archive_and_layers(self):
        archive = self.manifest["mission_archive"]
        paths = {path.relative_to(knowledge.ROOT).as_posix()
                 for path in (knowledge.ROOT / "data/originals").glob("*-artifacts.json")}
        self.assertEqual(set(archive["catalogues"]), paths)
        self.assertTrue(paths <= {row["path"] for row in self.manifest["inputs"]})
        expected = set()
        for path in paths:
            catalogue = json.loads((knowledge.ROOT / path).read_text(encoding="utf-8"))
            expected.update((catalogue["site"], a["id"]) for a in catalogue["artifacts"])
        self.assertTrue(expected)
        self.assertEqual(expected, {(a["site"], a["id"]) for a in archive["artifacts"]})
        urls = {knowledge.BASE + path for path in [*paths, archive["guide"], archive["schema"],
                                                    self.manifest["review_queue"], *self.manifest["layers"].values()]}
        urls.update(a["url"] for a in archive["artifacts"])
        sitemap = ElementTree.fromstring(self.outputs["sitemap.xml"])
        self.assertTrue(urls <= {item.text for item in sitemap.findall(".//{*}loc")})
        for url in urls:
            self.assertIn(url, self.outputs["llms.txt"].decode())

    def test_comparisons_have_independent_review_histories(self):
        pair = json.loads((knowledge.ROOT / "docs/layers.json").read_text())["pairs"][0]
        pair["review_status"] = dict(state="human-review-pending", reviewer=None, date=None)
        entry = f'[`{pair["id"]}`]'
        self.assertIn(entry, knowledge.review_queue([], [pair]).decode())
        pair["review_status"]["state"] = "human-reviewed"
        with self.assertRaises(ValueError):
            knowledge.review_queue([], [pair])
        pair["review_status"].update(reviewer="Test reviewer", date="2026-03-19")
        self.assertNotIn(entry, knowledge.review_queue([], [pair]).decode())
        pair["review_status"]["state"] = "reviewed"
        with self.assertRaises(ValueError):
            knowledge.review_queue([], [pair])

    def test_pending_claims_are_unambiguous_and_exhibits_come_first(self):
        queue = self.outputs[knowledge.QUEUE].decode()
        linked, other = queue.split("## Other claims")
        for path in ("llms.txt", "knowledge/index.html", "knowledge/search-index.json", "knowledge/manifest.json"):
            self.assertNotRegex(self.outputs[path].decode().lower(), r"reviewed (claims|knowledge|lunar-site|summaries)")
        for claim in self.index["claims"]:
            if claim["review_status"]["state"] != "human-review-pending":
                continue
            self.assertIn("human review is pending", claim["review_note"])
            self.assertEqual(queue.count("`" + claim["id"] + "`"), 1)
            self.assertIn(claim["url"], linked if claim.get("artifacts") else other)
            for ext in ("html", "md"):
                page = self.outputs["knowledge/entities/" + claim["entity_id"] + "." + ext].decode()
                self.assertIn(claim["review_note"], page)
                self.assertNotRegex(page.lower(), r"\breviewed (summary|claims|knowledge|lunar-site)\b")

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
