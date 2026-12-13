"""Integrity gates for archived replay, using fictional Git records only."""

import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

from reproduce_frozen_retrieval import frozen_files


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

    def test_changed_gold_or_algorithm_is_rejected(self):
        for path in ("evals/retrieval-v1/heldout.json", "tools/query_knowledge.py"):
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


if __name__ == "__main__":
    unittest.main()
