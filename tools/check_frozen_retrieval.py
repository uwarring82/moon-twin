"""Integrity gates for archived replay, using fictional Git records only."""

import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

from reproduce_frozen_retrieval import frozen_files, human_review_files, REVIEW_PREPARATION_PATHS


class FrozenReplayTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        self.git("init", "-q")
        self.git("config", "user.name", "Fictional test")
        self.git("config", "user.email", "test@example.invalid")
        records = {"knowledge/search-index.json": b'{"fictional": true}\n',
                   "tools/query_knowledge.py": b"# Fictional algorithm\n",
                   "evals/retrieval-v1/heldout.json": b'{"fictional": true}\n'}
        baseline = {"files": {path: hashlib.sha256(content).hexdigest()
                               for path, content in records.items() if not path.endswith("heldout.json")}}
        records["evals/retrieval-v1/baseline.json"] = json.dumps(baseline).encode()
        freeze = {"files": {path: hashlib.sha256(content).hexdigest()
                            for path, content in records.items() if path.startswith("evals/")}}
        records["evals/retrieval-v1/freeze.json"] = json.dumps(freeze).encode()
        for path, content in records.items():
            self.write(path, content)
        self.git("add", ".")
        self.git("commit", "-qm", "Fictional preregistration")
        self.freeze = self.git("rev-parse", "HEAD").decode().strip()
        self.write("tools/frozen/query_knowledge_v1.py", records["tools/query_knowledge.py"])
        self.write("evals/retrieval-v1/results.json", json.dumps({"freeze_commit": self.freeze}).encode())
        self.git("add", ".")
        self.git("commit", "-qm", "Fictional reviewed result")
        self.reviewed = self.git("rev-parse", "HEAD").decode().strip()

    def git(self, *arguments):
        return subprocess.check_output(["git", "-C", str(self.root), *arguments], stderr=subprocess.DEVNULL)

    def write(self, path, content):
        target = self.root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(content)

    def load(self):
        return frozen_files(self.root, self.freeze, self.reviewed)

    def test_changed_live_corpus_replays_original_bytes(self):
        self.write("knowledge/search-index.json", b"different maintained corpus")
        self.assertEqual(self.load()["knowledge/search-index.json"], b'{"fictional": true}\n')

    def test_only_the_preregistered_query_implementation_is_replayed(self):
        self.write("tools/query_knowledge.py", b"different live tool")
        self.assertEqual(self.load()["tools/query_knowledge.py"], b"# Fictional algorithm\n")
        (self.root / "tools/frozen/query_knowledge_v1.py").unlink()
        with self.assertRaisesRegex(ValueError, "Current frozen input changed"):
            self.load()

    def test_changed_gold_or_algorithm_is_rejected(self):
        for path in ("evals/retrieval-v1/heldout.json", "tools/frozen/query_knowledge_v1.py"):
            original = (self.root / path).read_bytes()
            self.write(path, original + b"changed")
            with self.assertRaisesRegex(ValueError, "Current frozen input changed"):
                self.load()
            self.write(path, original)

    def test_changed_manifest_or_result_is_rejected(self):
        for path, message in (("evals/retrieval-v1/freeze.json", "Current frozen input changed"),
                              ("evals/retrieval-v1/results.json", "reviewed result changed")):
            original = (self.root / path).read_bytes()
            self.write(path, original + b" ")
            with self.assertRaisesRegex(ValueError, message):
                self.load()
            self.write(path, original)

    def test_missing_immutable_history_fails(self):
        with self.assertRaisesRegex(ValueError, "Git evidence unavailable"):
            frozen_files(self.root, "0" * 40, self.reviewed)


class FrozenHumanPacketTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        self.git("init", "-q")
        self.git("config", "user.name", "Fictional worksheet test")
        self.git("config", "user.email", "test@example.invalid")
        self.source = b"Fictional original source wording.\n"
        self.check_source = b'{"fictional": "source-check-only"}\n'
        self.write("docs/source.md", self.source)
        self.write("data/source-check.json", self.check_source)
        self.inputs = {
            "knowledge/search-index.json": json.dumps({"claims": [{"evidence": [
                {"path": "docs/source.md", "sha256": hashlib.sha256(self.source).hexdigest()}]}]}).encode(),
            "evals/retrieval-v1/synthetic-index.json": b'{"claims": []}',
            "evals/retrieval-v1/heldout.json": json.dumps({"cases": [{"gold": {"source_checks": [
                {"path": "data/source-check.json"}]}}]}).encode(),
        }
        for path, content in self.inputs.items():
            self.write(path, content)
        self.git("add", ".")
        self.git("commit", "-qm", "Fictional original corpus and sources")
        self.freeze = self.git("rev-parse", "HEAD").decode().strip()
        for path in REVIEW_PREPARATION_PATHS:
            self.write(path, b"Fictional unchanged packet component.\n")
        self.git("add", ".")
        self.git("commit", "-qm", "Fictional reviewed packet")
        self.reviewed = self.git("rev-parse", "HEAD").decode().strip()

    def git(self, *arguments):
        return subprocess.check_output(["git", "-C", str(self.root), *arguments], stderr=subprocess.DEVNULL)

    def write(self, path, content):
        target = self.root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(content)

    def load(self):
        return human_review_files(self.root, self.inputs, self.freeze, self.reviewed)

    def test_evolved_live_sources_restore_original_evidence_and_checks(self):
        self.write("docs/source.md", b"New maintained source wording.\n")
        restored = self.load()
        self.assertEqual(restored["docs/source.md"], self.source)
        self.assertEqual(restored["data/source-check.json"], self.check_source)

    def test_changed_generator_packet_or_sealed_preparation_is_rejected(self):
        for path in REVIEW_PREPARATION_PATHS:
            original = (self.root / path).read_bytes()
            self.write(path, original + b"changed")
            with self.assertRaisesRegex(ValueError, "Reviewed human preparation changed"):
                self.load()
            self.write(path, original)

    def test_inconsistent_original_source_hash_is_rejected(self):
        index = json.loads(self.inputs["knowledge/search-index.json"])
        index["claims"][0]["evidence"][0]["sha256"] = "0" * 64
        self.inputs["knowledge/search-index.json"] = json.dumps(index).encode()
        with self.assertRaisesRegex(ValueError, "Frozen worksheet source hash differs"):
            self.load()

    def test_missing_packet_history_fails_closed(self):
        with self.assertRaisesRegex(ValueError, "Git evidence unavailable"):
            human_review_files(self.root, self.inputs, self.freeze, "0" * 40)


if __name__ == "__main__":
    unittest.main()
