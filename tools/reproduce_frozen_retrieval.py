"""Reproduce the original v1 evaluation after maintained source records evolve.

The live knowledge index may be re-pinned when a source document changes. This
adapter reconstructs the original baseline from its immutable preregistration,
then runs the unmodified evaluator against that baseline. It never evaluates the
live index and does not change the exposed questions, scorer or retained result.
Full Git history containing both pinned commits is required; there is no fallback.
"""

import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
FREEZE = "ae96b190250e991e8b754f12482ceffafae3254e"
REVIEWED = "be648fe9fa72bb01c9065d66f7423862c3d6f997"
DIRECTORY = "evals/retrieval-v1/"
RESULT = DIRECTORY + "results.json"
# Only these maintained corpus records may differ from the original baseline.
LIVE_CORPUS = {"knowledge/search-index.json", "knowledge/manifest.json",
               "data/knowledge/apollo11.json"}


def git(root, *arguments):
    process = subprocess.run(["git", "--no-replace-objects", "-C", str(root), *arguments],
                             capture_output=True)
    if process.returncode:
        raise ValueError("Pinned Git evidence unavailable: " + " ".join(arguments))
    return process.stdout


def frozen_files(root, freeze=FREEZE, reviewed=REVIEWED):
    """Authenticate current gold/code/result; return original baseline bytes."""
    read = lambda path: git(root, "show", freeze + ":" + path)
    freeze_path = DIRECTORY + "freeze.json"
    freeze_bytes = read(freeze_path)
    freeze_manifest = json.loads(freeze_bytes)
    baseline = json.loads(read(DIRECTORY + "baseline.json"))
    files = {freeze_path: freeze_bytes}
    expected = {**baseline["files"], **freeze_manifest["files"]}
    for path, digest in expected.items():
        if Path(path).is_absolute() or ".." in Path(path).parts:
            raise ValueError("Unsafe frozen path: " + path)
        content = read(path)
        if hashlib.sha256(content).hexdigest() != digest:
            raise ValueError("Preregistered hash differs: " + path)
        files[path] = content
    # Compare against pinned Git objects, not a mutable manifest's hash alone.
    for path, content in files.items():
        if path not in LIVE_CORPUS and (root / path).read_bytes() != content:
            raise ValueError("Current frozen input changed: " + path)
    result = git(root, "show", reviewed + ":" + RESULT)
    if (root / RESULT).read_bytes() != result:
        raise ValueError("Independently reviewed result changed")
    if json.loads(result)["freeze_commit"] != freeze:
        raise ValueError("Reviewed result names a different preregistration")
    files[RESULT] = result
    return files


def reproduce(root=ROOT):
    files = frozen_files(root)
    git_directory = git(root, "rev-parse", "--absolute-git-dir").decode().strip()
    with tempfile.TemporaryDirectory(prefix="moon-frozen-retrieval-") as temporary:
        snapshot = Path(temporary)
        for path, content in files.items():
            target = snapshot / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(content)
        # The unchanged evaluator authenticates these bytes against the original
        # object database. Its ROOT is the isolated snapshot, not today's corpus.
        environment = dict(os.environ, GIT_DIR=git_directory,
                           GIT_WORK_TREE=str(snapshot), GIT_NO_REPLACE_OBJECTS="1")
        process = subprocess.run([sys.executable, "-B", "tools/evaluate_retrieval.py", "--check"],
                                 cwd=snapshot, env=environment, capture_output=True, text=True)
        if process.returncode:
            raise ValueError(process.stdout + process.stderr)
        print(process.stdout.strip())
    print("Original preregistered corpus replayed; the maintained live index was not evaluated.")


if __name__ == "__main__":
    try:
        reproduce()
    except (OSError, ValueError, KeyError, TypeError) as error:
        print("Frozen reproduction failed: " + str(error), file=sys.stderr)
        raise SystemExit(1)
