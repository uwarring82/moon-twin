"""Reproduce the original v1 evaluation after maintained source records evolve.

The live knowledge index may be re-pinned when a source document changes. This
adapter reconstructs the original baseline from its immutable preregistration,
then runs the unmodified evaluator against that baseline. It never evaluates the
live index and does not change the exposed questions, scorer or retained result.
With --human-review, replay the unchanged human-worksheet generator against the
same original corpus and cited sources, without changing judgments or worksheets.
Full Git history containing the pinned commits is required; there is no fallback.
"""

import argparse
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
HUMAN_PACKET_REVIEWED = "19ba2b443e23e3d1dc1703e2b1df2927f4e0d7a0"
HUMAN_PACKET_PATHS = ("tools/build_human_review_packet.py",
                      "evals/human-review-v1/README.md",
                      "evals/human-review-v1/decision-template.json",
                      "evals/human-review-v1/production-worksheet.md",
                      "evals/human-review-v1/synthetic-worksheet.md")
# Preserve the original preparation contribution. Actual later human decisions
# or privately collected sample records are separate additions, never these
# templates, protocols or explicitly fictional examples.
REVIEW_PREPARATION_PATHS = HUMAN_PACKET_PATHS + (
    "tools/sealed_sample.py", "tools/check_sealed_sample.py",
    "evals/sealed-sample-v1/README.md",
    "evals/sealed-sample-v1/commitment.schema.json",
    "evals/sealed-sample-v1/execution.template.json",
    "evals/sealed-sample-v1/protocol.md",
    "evals/sealed-sample-v1/registration.template.json",
    "evals/sealed-sample-v1/sample.schema.json",
    "evals/sealed-sample-v1/sample.template.json",
    "evals/sealed-sample-v1/toy-commitment.json",
    "evals/sealed-sample-v1/toy-salt.hex",
    "evals/sealed-sample-v1/toy-sample.json",
)
DIRECTORY = "evals/retrieval-v1/"
RESULT = DIRECTORY + "results.json"
# Keep the preregistered implementation byte-identical while the live
# retriever evolves. Replay always reads the original Git object under its
# original name. Require a second exact copy at the archival path.
ARCHIVE = {"tools/query_knowledge.py": "tools/frozen/query_knowledge_v1.py"}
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
        current = root / ARCHIVE.get(path, path)
        if path not in LIVE_CORPUS and (not current.is_file() or current.read_bytes() != content):
            raise ValueError("Current frozen input changed: " + path)
    result = git(root, "show", reviewed + ":" + RESULT)
    if (root / RESULT).read_bytes() != result:
        raise ValueError("Independently reviewed result changed")
    if json.loads(result)["freeze_commit"] != freeze:
        raise ValueError("Reviewed result names a different preregistration")
    files[RESULT] = result
    return files


def human_review_files(root, frozen_inputs, freeze=FREEZE, reviewed=HUMAN_PACKET_REVIEWED):
    """Authenticate the reviewed packet; restore its original cited sources."""
    files = {}
    for path in REVIEW_PREPARATION_PATHS:
        content = git(root, "show", reviewed + ":" + path)
        if (root / path).read_bytes() != content:
            raise ValueError("Reviewed human preparation changed: " + path)
        files[path] = content
    sources = {}
    for path in ("knowledge/search-index.json", DIRECTORY + "synthetic-index.json"):
        for claim in json.loads(frozen_inputs[path])["claims"]:
            for evidence in claim["evidence"]:
                path, digest = evidence["path"], evidence["sha256"]
                if path in sources and sources[path] != digest:
                    raise ValueError("Conflicting frozen worksheet source hashes: " + path)
                sources[path] = digest
    for case in json.loads(frozen_inputs[DIRECTORY + "heldout.json"])["cases"]:
        for source in case["gold"]["source_checks"]:
            sources.setdefault(source["path"], None)
    for path, digest in sources.items():
        if Path(path).is_absolute() or ".." in Path(path).parts:
            raise ValueError("Unsafe frozen worksheet source path: " + path)
        content = git(root, "show", freeze + ":" + path)
        if digest is not None and hashlib.sha256(content).hexdigest() != digest:
            raise ValueError("Frozen worksheet source hash differs: " + path)
        if path in frozen_inputs and frozen_inputs[path] != content:
            raise ValueError("Worksheet source differs from authenticated baseline: " + path)
        files[path] = content
    return files


def reproduce(root=ROOT, human_review=False):
    files = frozen_files(root)
    if human_review:
        files.update(human_review_files(root, files))
    git_directory = git(root, "rev-parse", "--absolute-git-dir").decode().strip()
    with tempfile.TemporaryDirectory(prefix="moon-frozen-retrieval-") as temporary:
        snapshot = Path(temporary)
        for path, content in files.items():
            target = snapshot / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(content)
        # Both unchanged programs see the isolated original snapshot, not today's
        # maintained corpus. The evaluator also checks the original Git objects.
        environment = dict(os.environ, GIT_DIR=git_directory,
                           GIT_WORK_TREE=str(snapshot), GIT_NO_REPLACE_OBJECTS="1")
        command = "tools/build_human_review_packet.py" if human_review else "tools/evaluate_retrieval.py"
        process = subprocess.run([sys.executable, "-B", command, "--check"],
                                 cwd=snapshot, env=environment, capture_output=True, text=True)
        if process.returncode:
            raise ValueError(process.stdout + process.stderr)
        print(process.stdout.strip())
    if human_review:
        print("Original human worksheets reproduced against frozen sources; no judgments or live corpus were changed.")
    else:
        print("Original preregistered corpus replayed; the maintained live index was not evaluated.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--human-review", action="store_true",
                        help="Check the reviewed human worksheets against the original frozen corpus and cited sources.")
    arguments = parser.parse_args()
    try:
        reproduce(human_review=arguments.human_review)
    except (OSError, ValueError, KeyError, TypeError) as error:
        print("Frozen reproduction failed: " + str(error), file=sys.stderr)
        raise SystemExit(1)
