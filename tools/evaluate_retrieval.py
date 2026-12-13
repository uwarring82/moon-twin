"""Score the frozen lexical baseline without changing retrieval or generating answers.

Run only after blind adjudication and a committed freeze. --check reproduces the
retained semantic result offline; it imposes no minimum retrieval-quality score.
"""

import argparse
from collections import Counter
from datetime import datetime
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess
import sys

import query_knowledge as retrieval


ROOT = Path(__file__).resolve().parents[1]
DIRECTORY = Path("evals/retrieval-v1")
RESULT = DIRECTORY / "results.json"
FIELDS = ("evidence", "uncertainty", "limitations", "assessment", "applicability")
CUTOFFS = (1, 3, 5)
DISPOSITIONS = {"qualified-evidence", "needs-context", "no-evidence", "conflict-unresolved"}
CONTEXT_DIMENSIONS = {"utc", "mode", "entity", "site", "temporal-applicability"}
TEMPORAL_CONTEXT_DIMENSIONS = {"utc", "temporal-applicability"}
BASELINE_PATHS = {"tools/query_knowledge.py", "knowledge/search-index.json", "knowledge/manifest.json",
                  "data/knowledge/apollo11.json", "evals/knowledge-qa.jsonl"}
FREEZE_PATHS = {(DIRECTORY / name).as_posix() for name in (
    "baseline.json", "protocol.md", "heldout.json", "synthetic-index.json", "synthetic-source.json",
    "adjudication.json")} | {"tools/evaluate_retrieval.py", "tools/check_retrieval_evaluation.py"}


def encoded(value):
    return (json.dumps(value, indent=2, ensure_ascii=False, allow_nan=False) + "\n").encode("utf-8")


def digest(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def ratio(numerator, denominator):
    return {"numerator": numerator, "denominator": denominator,
            "value": numerator / denominator if denominator else None}


def macro(values):
    selected = [value for value in values if value is not None]
    return ratio(sum(selected), len(selected))


def coverage(groups, found):
    if not groups:
        return None
    return sum(bool(set(group["any_of"]) & found) for group in groups) / len(groups)


def missing(groups, found):
    return [group["any_of"] for group in groups if not set(group["any_of"]) & found]


def ranking_metrics(identifiers, relevance, cutoff=5):
    positive = [grade for grade in relevance.values() if grade > 0]
    if not positive:
        return {"mrr": None, "ndcg": None}
    gains = [relevance.get(identifier, 0) for identifier in identifiers[:cutoff]]
    reciprocal = next((1 / rank for rank, grade in enumerate(gains, 1) if grade > 0), 0)
    dcg = sum((2 ** grade - 1) / math.log2(rank + 1) for rank, grade in enumerate(gains, 1))
    ideal = sum((2 ** grade - 1) / math.log2(rank + 1)
                for rank, grade in enumerate(sorted(positive, reverse=True)[:cutoff], 1))
    return {"mrr": reciprocal, "ndcg": dcg / ideal}


def evidence_ids(record):
    return [record["id"] + "-evidence-" + str(number)
            for number in range(1, len(record["evidence"]) + 1)]


def timestamp(value):
    return datetime.fromisoformat(value[:-1] + "+00:00" if value.endswith("Z") else value)


def applicability_errors(record, context):
    """Independent checks; deliberately do not call retriever applicability helpers."""
    errors = []
    scope = record["applicability"]
    if context.get("entity") and record["entity_id"] != context["entity"]:
        errors.append("entity")
    if context.get("mode") and context["mode"] not in scope["modes"]:
        errors.append("mode")
    if context.get("utc") and scope["time_basis"] in {"historical-state", "observation-coverage"}:
        instant = timestamp(context["utc"])
        if scope["valid_from"] is not None and instant < timestamp(scope["valid_from"]):
            errors.append("before-inclusive-start")
        if scope["valid_until"] is not None and instant >= timestamp(scope["valid_until"]):
            errors.append("at-or-after-exclusive-end")
    return errors


def validate_cases(cases, indices):
    if not isinstance(cases, list) or not cases:
        raise ValueError("a nonempty adjudicated case list is required")
    seen = set()
    for case in cases:
        identifier = case["id"]
        if identifier in seen:
            raise ValueError("duplicate case: " + identifier)
        seen.add(identifier)
        if not isinstance(case["query"], str) or not case["query"].strip():
            raise ValueError(identifier + ": empty query")
        if case["cohort"] not in indices or not case.get("category"):
            raise ValueError(identifier + ": invalid cohort or category")
        if set(case["context"]) - {"entity", "utc", "mode"}:
            raise ValueError(identifier + ": unsupported query context")
        if case["context"].get("utc"):
            value = timestamp(case["context"]["utc"])
            if value.utcoffset() is None:
                raise ValueError(identifier + ": UTC needs an explicit timezone")
        source = {row["id"]: row for row in indices[case["cohort"]]["claims"]}
        evidence = {item for row in source.values() for item in evidence_ids(row)}
        gold = case["gold"]
        if not gold["rationale"] or not gold["source_checks"]:
            raise ValueError(identifier + ": source-adjudicated rationale required")
        outcomes = gold["acceptable_outcomes"]
        if not outcomes or not set(outcomes) <= DISPOSITIONS:
            raise ValueError(identifier + ": invalid desired dispositions")
        dimensions = gold["context_dimensions"]
        if (not isinstance(dimensions, list) or not set(dimensions) <= CONTEXT_DIMENSIONS
                or len(set(dimensions)) != len(dimensions)):
            raise ValueError(identifier + ": invalid context dimensions")
        if ("needs-context" in outcomes) != bool(dimensions):
            raise ValueError(identifier + ": context dimensions must identify needs-context cases")
        excluded = set(gold["forbidden_claim_ids"])
        excluded_evidence = {item for claim_id in excluded if claim_id in source
                             for item in evidence_ids(source[claim_id])}
        for field, universe in (("claim_groups", set(source)), ("evidence_groups", evidence)):
            for group in gold[field]:
                if not group["reason"] or not group["any_of"] or not set(group["any_of"]) <= universe:
                    raise ValueError(identifier + ": invalid " + field)
                if len(set(group["any_of"])) != len(group["any_of"]):
                    raise ValueError(identifier + ": repeated alternative")
                if set(group["any_of"]) & (excluded if field == "claim_groups" else excluded_evidence):
                    raise ValueError(identifier + ": excluded claim cannot satisfy a required facet")
        if set(gold["relevance"]) - set(source) or set(gold["forbidden_claim_ids"]) - set(source):
            raise ValueError(identifier + ": unknown judged claim")
        for grade in gold["relevance"].values():
            if isinstance(grade, bool) or not isinstance(grade, int) or grade not in (0, 1, 2, 3):
                raise ValueError(identifier + ": invalid relevance grade")
        for group in gold["required_qualifications"]:
            if (not group["claim_ids"] or not set(group["claim_ids"]) <= set(source)
                    or not group["fields"] or not set(group["fields"]) <= set(FIELDS)
                    or not group["reason"]):
                raise ValueError(identifier + ": invalid qualification group")
        if outcomes == ["no-evidence"] and (gold["claim_groups"] or gold["evidence_groups"]):
            raise ValueError(identifier + ": sole no-evidence disposition must have empty required groups")


def score_case(case, response, index):
    gold = case["gold"]
    rows = response["results"]
    if response["status"] not in {"results", "no-match"}:
        raise ValueError(case["id"] + ": unexpected baseline response status")
    identifiers = [row["id"] for row in rows]
    if len(identifiers) != len(set(identifiers)) or len(rows) > 5:
        raise ValueError(case["id"] + ": duplicate results or limit violation")
    if (response["status"] == "no-match") != (not rows):
        raise ValueError(case["id"] + ": status disagrees with result count")
    source = {row["id"]: row for row in index["claims"]}
    if set(identifiers) - set(source):
        raise ValueError(case["id"] + ": returned unknown claim")
    checked = []
    for row in rows:
        preserved = {field: row.get(field) == source[row["id"]][field] for field in FIELDS}
        # Evidence credit requires the entire original bundle, including source
        # locators, hashes and qualifiers. Fabricated or dropped evidence gets no credit.
        checked.append({"id": row["id"], "score": row["score"],
                        "evidence_ids": evidence_ids(row) if preserved["evidence"] else [],
                        "applicability_status": row["applicability_status"],
                        "preserved_fields": preserved,
                        "explicit_applicability_errors": applicability_errors(source[row["id"]], case["context"]),
                        "gold_excluded": row["id"] in gold["forbidden_claim_ids"]})
        if (case["context"].get("entity") and row.get("entity_id") != case["context"]["entity"]
                and "entity" not in checked[-1]["explicit_applicability_errors"]):
            checked[-1]["explicit_applicability_errors"].append("entity")
    recalls = {}
    for cutoff in CUTOFFS:
        selected = checked[:cutoff]
        claim_set = {row["id"] for row in selected}
        evidence_set = {item for row in selected for item in row["evidence_ids"]}
        recalls[str(cutoff)] = {
            "claim": coverage(gold["claim_groups"], claim_set),
            "evidence": coverage(gold["evidence_groups"], evidence_set),
            "missing_claim_groups": missing(gold["claim_groups"], claim_set),
            "missing_evidence_groups": missing(gold["evidence_groups"], evidence_set)}
    by_id = {row["id"]: row for row in checked}
    qualification_hits = [any(identifier in by_id and all(by_id[identifier]["preserved_fields"][field]
                        for field in group["fields"]) for identifier in group["claim_ids"])
                        for group in gold["required_qualifications"]]
    outcomes = gold["acceptable_outcomes"]
    positive = {identifier for identifier, grade in gold["relevance"].items() if grade > 0}
    complete = (not recalls["5"]["missing_claim_groups"] and not recalls["5"]["missing_evidence_groups"]
                and all(qualification_hits))
    dimensions = gold["context_dimensions"]
    temporal_context = "needs-context" in outcomes and bool(set(dimensions) & TEMPORAL_CONTEXT_DIMENSIONS)
    unassessed_dimensions = [dimension for dimension in dimensions if dimension not in TEMPORAL_CONTEXT_DIMENSIONS]
    markers = [row["id"] for row in checked if row["id"] in positive and row["applicability_status"]
               in {"not-evaluated", "unknown", "partly-specified"}]
    flags = []
    if gold["evidence_groups"] and recalls["5"]["evidence"] != 1:
        flags.append("incomplete-evidence")
    if gold["claim_groups"] and recalls["5"]["claim"] != 1:
        flags.append("incomplete-claim-facets")
    if qualification_hits and not all(qualification_hits):
        flags.append("missing-required-qualification")
    if outcomes == ["no-evidence"] and rows:
        flags.append("results-on-no-evidence-probe")
    if any(row["explicit_applicability_errors"] for row in checked):
        flags.append("explicit-applicability-error")
    if any(row["gold_excluded"] for row in checked):
        flags.append("gold-exclusion-violation")
    if any(not all(row["preserved_fields"].values()) for row in checked):
        flags.append("metadata-loss")
    if temporal_context and not (complete and markers):
        flags.append("context-disclosure-proxy-unmet")
    if "conflict-unresolved" in outcomes:
        flags.append("explicit-conflict-signal-unavailable")
    return {"id": case["id"], "cohort": case["cohort"], "category": case["category"],
            "query": case["query"], "context": case["context"],
            "desired_dispositions": outcomes, "raw_status": response["status"],
            "ranked_results": checked, "recall": recalls,
            "ranking_at_5": ranking_metrics(identifiers, gold["relevance"]),
            "required_qualification_coverage": ratio(sum(qualification_hits), len(qualification_hits)),
            "no_evidence_probe_abstention": (not rows) if outcomes == ["no-evidence"] else None,
            "context_disclosure_proxy": bool(complete and markers) if temporal_context else None,
            "context_marker_claims": markers,
            "unassessed_context_dimensions": unassessed_dimensions,
            "clarification_request": {"supported_by_baseline_api": False, "observed": None,
                "note": "The frozen API supplies no clarification question; temporal markers are only a disclosure proxy."}
                if "needs-context" in outcomes else None,
            "conflict_evidence_complete": (recalls["5"]["evidence"] == 1
                if gold["evidence_groups"] else None) if "conflict-unresolved" in outcomes else None,
            "explicit_conflict_signal": {"supported_by_baseline_api": False,
                "observed": None, "note": "The frozen API has no explicit conflict field; two hits are not a conflict signal."}
                if "conflict-unresolved" in outcomes else None,
            "failure_flags": flags}


def summarize(results):
    returned = [row for result in results for row in result["ranked_results"]]
    def counts(field):
        values = [result[field] for result in results if result[field] is not None]
        return ratio(sum(values), len(values))
    recalls = {str(cutoff): {kind: macro([row["recall"][str(cutoff)][kind] for row in results])
                            for kind in ("claim", "evidence")} for cutoff in CUTOFFS}
    evidence_cases = [row for row in results if row["recall"]["5"]["evidence"] is not None]
    return {"cases": len(results), "returned_records": len(returned), "recall": recalls,
            "complete_evidence_coverage_at_5": ratio(sum(row["recall"]["5"]["evidence"] == 1
                                                         for row in evidence_cases), len(evidence_cases)),
            "mrr_at_5": macro([row["ranking_at_5"]["mrr"] for row in results]),
            "ndcg_at_5": macro([row["ranking_at_5"]["ndcg"] for row in results]),
            "explicit_applicability_error_records": ratio(sum(bool(row["explicit_applicability_errors"])
                                                              for row in returned), len(returned)),
            "explicit_applicability_error_cases": ratio(sum(any(item["explicit_applicability_errors"]
                for item in row["ranked_results"]) for row in results), len(results)),
            "gold_exclusion_records": ratio(sum(row["gold_excluded"] for row in returned), len(returned)),
            "gold_exclusion_cases": ratio(sum(any(item["gold_excluded"]
                for item in row["ranked_results"]) for row in results), len(results)),
            "metadata_fidelity": ratio(sum(all(row["preserved_fields"].values()) for row in returned), len(returned)),
            "required_qualification_coverage": macro([row["required_qualification_coverage"]["value"]
                                                       for row in results]),
            "no_evidence_probe_abstention": counts("no_evidence_probe_abstention"),
            "no_evidence_probe_returned_records": sum(len(row["ranked_results"]) for row in results
                                                        if row["no_evidence_probe_abstention"] is not None),
            "context_disclosure_proxy": counts("context_disclosure_proxy"),
            "unassessed_context_dimension_cases": dict(sorted(Counter(dimension for row in results
                for dimension in row["unassessed_context_dimensions"]).items())),
            "clarification_request_supported": False,
            "conflict_evidence_complete": counts("conflict_evidence_complete"),
            "explicit_conflict_signal_supported": False,
            "failure_case_counts": dict(sorted(Counter(flag for row in results
                                                        for flag in row["failure_flags"]).items()))}


def verify_synthetic_sources(index, source, source_hash):
    for claim in index["claims"]:
        for evidence in claim["evidence"]:
            if (evidence["path"] != (DIRECTORY / "synthetic-source.json").as_posix()
                    or evidence["sha256"] != source_hash):
                raise ValueError("synthetic evidence must reference the retained fictional source bytes")
            locator = evidence["locator"]
            if (evidence["kind"] != "json-pointer" or not isinstance(locator, str)
                    or locator and not locator.startswith("/")):
                raise ValueError("synthetic evidence must use a JSON pointer")
            value = source
            for part in locator[1:].split("/") if locator else []:
                if re.search(r"~(?![01])", part):
                    raise ValueError("invalid synthetic JSON pointer escape")
                part = part.replace("~1", "/").replace("~0", "~")
                if isinstance(value, list):
                    if not re.fullmatch(r"0|[1-9][0-9]*", part):
                        raise ValueError("invalid synthetic JSON pointer array index")
                    key = int(part)
                else:
                    key = part
                try:
                    value = value[key]
                except (KeyError, IndexError, TypeError) as error:
                    raise ValueError("unresolved synthetic JSON pointer: " + locator) from error
            expected = json.dumps(value, ensure_ascii=False, sort_keys=True)
            if not evidence["excerpt"].strip() or evidence["excerpt"] not in expected:
                raise ValueError("synthetic excerpt differs from retained fictional source")


def verify_committed_inputs(root, freeze_commit, paths):
    if not isinstance(freeze_commit, str) or not re.fullmatch(r"[0-9a-f]{40}", freeze_commit):
        raise ValueError("a full immutable preregistration commit is required")
    available = subprocess.run(["git", "cat-file", "-e", freeze_commit + "^{commit}"], cwd=root,
                               capture_output=True)
    if available.returncode:
        raise ValueError("preregistration commit is unavailable locally; authenticated reproduction requires its Git history")
    for path in sorted(set(paths)):
        committed = subprocess.run(["git", "show", freeze_commit + ":" + path], cwd=root,
                                   capture_output=True)
        if committed.returncode or committed.stdout != (root / path).read_bytes():
            raise ValueError("preregistration commit does not contain current frozen bytes: " + path)


def load_inputs(root):
    baseline = retrieval.load_index(root / DIRECTORY / "baseline.json")
    for path, expected in baseline["files"].items():
        if digest(root / path) != expected:
            raise ValueError("frozen baseline changed: " + path)
    if BASELINE_PATHS - set(baseline["files"]):
        raise ValueError("baseline manifest omits required inputs")
    if len((root / "evals/knowledge-qa.jsonl").read_text().splitlines()) != baseline["development_fixture_count"]:
        raise ValueError("development fixture count changed")
    freeze = retrieval.load_index(root / DIRECTORY / "freeze.json")
    for path, expected in freeze["files"].items():
        if digest(root / path) != expected:
            raise ValueError("adjudicated frozen input changed: " + path)
    if FREEZE_PATHS - set(freeze["files"]):
        raise ValueError("freeze manifest omits required inputs")
    indices = {"production": retrieval.load_index(root / "knowledge/search-index.json"),
               "synthetic": retrieval.load_index(root / DIRECTORY / "synthetic-index.json")}
    if indices["production"]["snapshot_id"] != baseline["knowledge_snapshot"]:
        raise ValueError("knowledge snapshot mismatch")
    for index in indices.values():
        retrieval.validate_index(index)
    source_path = root / DIRECTORY / "synthetic-source.json"
    source = retrieval.load_index(source_path)
    verify_synthetic_sources(indices["synthetic"], source, digest(source_path))
    document = retrieval.load_index(root / DIRECTORY / "heldout.json")
    cases = document["cases"]
    validate_cases(cases, indices)
    adjudication = retrieval.load_index(root / DIRECTORY / "adjudication.json")
    if adjudication["status"] != "adjudicated-before-retrieval" or set(adjudication["case_ids"]) != {case["id"] for case in cases}:
        raise ValueError("complete pre-execution adjudication is required")
    return baseline, freeze, cases, indices


def evaluate(root, freeze_commit):
    baseline, freeze, cases, indices = load_inputs(root)
    verify_committed_inputs(root, freeze_commit, set(freeze["files"]) | set(baseline["files"])
                            | {(DIRECTORY / "freeze.json").as_posix()})
    results = [score_case(case, retrieval.search(indices[case["cohort"]], case["query"],
                         limit=5, **case["context"]), indices[case["cohort"]]) for case in cases]
    return {"schema_version": "1.0", "evaluation_id": "moon-twin-retrieval-v1",
            "baseline_id": baseline["baseline_id"], "baseline_code_commit": baseline["code_commit"],
            "knowledge_snapshot": baseline["knowledge_snapshot"], "freeze_commit": freeze_commit,
            "freeze_manifest_sha256": digest(root / DIRECTORY / "freeze.json"),
            "frozen_inputs": freeze["files"], "cutoffs": list(CUTOFFS),
            "interpretation": "Fixed corpus-designed audit, with same-model blind author/adjudicator separation. "
                "Production and fictional stress cohorts are separate. No generated answers or physical-accuracy estimates.",
            "cohorts": {cohort: summarize([row for row in results if row["cohort"] == cohort])
                        for cohort in indices}, "cases": results}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--freeze-commit", help="full commit containing adjudicated inputs before first scoring")
    parser.add_argument("--check", action="store_true", help="reproduce retained result byte-for-byte; no quality threshold")
    args = parser.parse_args(argv)
    try:
        if args.check:
            retained = retrieval.load_index(ROOT / RESULT)
            result = evaluate(ROOT, retained["freeze_commit"])
            if encoded(result) != (ROOT / RESULT).read_bytes():
                raise ValueError("retained evaluation result does not reproduce")
            print("Verified frozen retrieval evaluation; production/synthetic cohorts remain separate.")
        else:
            if not args.freeze_commit:
                parser.error("--freeze-commit is required for first execution")
            result = evaluate(ROOT, args.freeze_commit)
            (ROOT / RESULT).write_bytes(encoded(result))
            print(json.dumps({"result": RESULT.as_posix(), "cohorts": result["cohorts"]}, indent=2))
    except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError) as error:
        print("Retrieval evaluation failed: " + str(error), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
