"""Validate private labels and commit exact bytes; never run retrieval or attest blindness."""

import argparse
from collections import Counter
from datetime import date, datetime
import hashlib
import json
import math
from pathlib import Path
import re
from urllib.parse import urlsplit

DOMAIN = b"moon-twin-sealed-sample-v1\x00"
SCHEMA = "moon-twin-sealed-sample/1"
COMMITMENT_SCHEMA = "moon-twin-sealed-commitment/1"
KINDS = {"human-sealed", "fictional-toy"}
STRATA = {"evidence-bearing": "qualified-evidence", "unavailable-evidence": "no-evidence",
          "missing-context": "needs-context"}
CONTEXT = {"entity", "utc", "mode", "site"}
FIELDS = {"evidence", "uncertainty", "limitations", "assessment", "applicability"}


class ValidationError(ValueError):
    """Fixed diagnostic text only; never interpolate private values."""


def require(condition, message):
    if not condition:
        raise ValidationError(message)


def keys(value, names):
    require(isinstance(value, dict) and set(value) == set(names.split()), "Invalid object fields")


def string(value):
    require(isinstance(value, str) and bool(value.strip()), "Expected nonempty text")


def identifier(value):
    require(isinstance(value, str) and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,79}", value),
            "Invalid identifier")


def identifiers(value, minimum=0):
    require(isinstance(value, list) and len(value) >= minimum, "Invalid identifier list")
    for item in value:
        identifier(item)
    require(len(value) == len(set(value)), "Duplicate identifier")


def hex_value(value, length):
    require(isinstance(value, str) and re.fullmatch(r"[0-9a-f]{" + str(length) + "}", value),
            "Invalid lowercase hexadecimal value")


def strict_json(raw):
    def object_pairs(pairs):
        result = {}
        for key, value in pairs:
            require(key not in result, "Duplicate JSON key")
            result[key] = value
        return result

    def constant(_):
        raise ValidationError("Nonfinite JSON number")

    def finite_float(value):
        number = float(value)
        require(math.isfinite(number), "Nonfinite JSON number")
        return number

    try:
        return json.loads(raw.decode("utf-8"), object_pairs_hook=object_pairs,
                          parse_constant=constant, parse_float=finite_float)
    except (UnicodeError, json.JSONDecodeError):
        raise ValidationError("Expected UTF-8 JSON without a BOM") from None


def validate(raw):
    sample = strict_json(raw)
    keys(sample, "schema_version kind sample_id corpus roles cases")
    require(sample["schema_version"] == SCHEMA and isinstance(sample["kind"], str) and
            sample["kind"] in KINDS, "Invalid sample type")
    identifier(sample["sample_id"])
    corpus = sample["corpus"]
    keys(corpus, "commit index_sha256 manifest_sha256")
    hex_value(corpus["commit"], 40)
    for field in ("index_sha256", "manifest_sha256"):
        hex_value(corpus[field], 64)
    roles = sample["roles"]
    keys(roles, "authors adjudicators custodian evaluator developers")
    for role, minimum in (("authors", 1), ("adjudicators", 2), ("developers", 1)):
        identifiers(roles[role], minimum)
    for role in ("custodian", "evaluator"):
        identifier(roles[role])
    protected = set(roles["authors"] + roles["adjudicators"] + [roles["custodian"], roles["evaluator"]])
    require(not protected.intersection(roles["developers"]), "Developer overlaps sealed-sample role")
    require(isinstance(sample["cases"], list), "Expected cases list")
    seen, counts = set(), Counter()
    for case in sample["cases"]:
        keys(case, "id stratum author_id question context gold adjudication")
        identifier(case["id"])
        require(case["id"] not in seen, "Duplicate case ID")
        seen.add(case["id"])
        require(isinstance(case["stratum"], str) and case["stratum"] in STRATA, "Invalid stratum")
        counts[case["stratum"]] += 1
        require(case["author_id"] in roles["authors"], "Unknown author")
        string(case["question"])
        context = case["context"]
        keys(context, "entity utc mode site")
        for value in context.values():
            if value is not None:
                string(value)
        if context["utc"] is not None:
            try:
                require(datetime.fromisoformat(context["utc"].replace("Z", "+00:00")).tzinfo is not None,
                        "UTC context must have timezone")
            except ValueError:
                raise ValidationError("Invalid timezone-aware UTC context") from None
        adjudication = case["adjudication"]
        keys(adjudication, "reviewer_ids date decision notes")
        identifiers(adjudication["reviewer_ids"], 2)
        require(set(adjudication["reviewer_ids"]) <= set(roles["adjudicators"]) and
                case["author_id"] not in adjudication["reviewer_ids"], "Invalid or self adjudication")
        require(adjudication["decision"] == "accepted", "Unresolved adjudication")
        require(isinstance(adjudication["date"], str) and
                re.fullmatch(r"\d{4}-\d{2}-\d{2}", adjudication["date"]), "Invalid review date")
        try:
            date.fromisoformat(adjudication["date"])
        except ValueError:
            raise ValidationError("Invalid review date") from None
        string(adjudication["notes"])
        gold = case["gold"]
        keys(gold, "claim_groups evidence_groups relevance forbidden_claim_ids required_qualifications "
                   "acceptable_outcomes rationale context_dimensions source_checks")
        require(gold["acceptable_outcomes"] == [STRATA[case["stratum"]]], "Disposition disagrees with stratum")
        string(gold["rationale"])
        identifiers(gold["forbidden_claim_ids"])
        identifiers(gold["context_dimensions"])
        require(set(gold["context_dimensions"]) <= CONTEXT, "Invalid missing-context dimension")
        require(all(context[field] is None for field in gold["context_dimensions"]),
                "Missing context was supplied")
        require(isinstance(gold["relevance"], dict), "Invalid relevance judgments")
        for claim, grade in gold["relevance"].items():
            identifier(claim)
            require(type(grade) is int and grade in (1, 2, 3), "Invalid relevance grade")
        required_claims = set()
        for field in ("claim_groups", "evidence_groups"):
            require(isinstance(gold[field], list), "Invalid facet list")
            for group in gold[field]:
                keys(group, "any_of reason")
                identifiers(group["any_of"], 1)
                string(group["reason"])
                if field == "claim_groups":
                    required_claims.update(group["any_of"])
                else:
                    for evidence_id in group["any_of"]:
                        claim_id, separator, number = evidence_id.rpartition("-evidence-")
                        require(separator and re.fullmatch(r"[1-9][0-9]*", number), "Invalid evidence ID")
                        required_claims.add(claim_id)
        require(isinstance(gold["required_qualifications"], list), "Invalid qualification list")
        for group in gold["required_qualifications"]:
            keys(group, "claim_ids fields reason")
            identifiers(group["claim_ids"], 1)
            identifiers(group["fields"], 1)
            require(set(group["fields"]) <= FIELDS, "Unknown qualification field")
            string(group["reason"])
            required_claims.update(group["claim_ids"])
        require(required_claims <= set(gold["relevance"]), "Required claim lacks relevance judgment")
        require(not required_claims.intersection(gold["forbidden_claim_ids"]), "Required claim is forbidden")
        require(isinstance(gold["source_checks"], list) and gold["source_checks"], "Missing source checks")
        for source in gold["source_checks"]:
            keys(source, "url locator reason")
            for value in source.values():
                string(value)
            parsed = urlsplit(source["url"])
            require(parsed.scheme == "https" and bool(parsed.netloc), "Invalid source URL")
        if case["stratum"] == "evidence-bearing":
            require(gold["claim_groups"] and gold["evidence_groups"] and gold["required_qualifications"],
                    "Evidence-bearing case lacks facets or qualifications")
        if case["stratum"] == "unavailable-evidence":
            require(not any(gold[field] for field in ("claim_groups", "evidence_groups", "relevance",
                                                       "required_qualifications")), "Unavailable case has positive gold")
        require(bool(gold["context_dimensions"]) == (case["stratum"] == "missing-context"),
                "Missing-context label disagrees with stratum")
    expected = dict(zip(STRATA, (8, 3, 3) if sample["kind"] == "human-sealed" else (1, 1, 1)))
    require(dict(counts) == expected, "Wrong prespecified stratum counts")
    if sample["kind"] == "human-sealed":
        require(max(Counter(case["author_id"] for case in sample["cases"]).values()) <= 2,
                "Human author exceeds two selected questions")
    return sample


def salt_bytes(raw):
    require(re.fullmatch(rb"[0-9a-f]{64}\n?", raw) is not None, "Salt must be 64 lowercase hex characters with optional LF")
    return bytes.fromhex(raw.decode("ascii"))


def commitment(raw, salt):
    sample = validate(raw)
    require(isinstance(salt, bytes) and len(salt) == 32, "Salt must contain 32 bytes")
    return {"schema_version": COMMITMENT_SCHEMA, "kind": sample["kind"], "sample_id": sample["sample_id"],
            "corpus": sample["corpus"],
            "algorithm": "sha256-domain-salt-exact-bytes-v1", "sample_bytes": len(raw),
            "digest": hashlib.sha256(DOMAIN + salt + raw).hexdigest()}


def verify(raw, salt, manifest_raw):
    manifest = strict_json(manifest_raw)
    keys(manifest, "schema_version kind sample_id corpus algorithm sample_bytes digest")
    hex_value(manifest["digest"], 64)
    require(type(manifest["sample_bytes"]) is int and manifest["sample_bytes"] > 0, "Invalid sample byte count")
    require(manifest == commitment(raw, salt), "Commitment mismatch")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("validate", "commit", "verify"))
    parser.add_argument("sample", type=Path)
    parser.add_argument("--salt-file", type=Path)
    parser.add_argument("--commitment", type=Path)
    args = parser.parse_args()
    try:
        raw = args.sample.read_bytes()
        if args.action == "validate":
            require(args.salt_file is None and args.commitment is None, "Unexpected validation option")
            validate(raw)
            print("Structurally valid sample; content truth and historical blindness are unverified.")
        else:
            require(args.salt_file is not None, "Salt file required")
            salt = salt_bytes(args.salt_file.read_bytes())
            if args.action == "commit":
                require(args.commitment is None, "Unexpected commitment input")
                print(json.dumps(commitment(raw, salt), indent=2))
            else:
                require(args.commitment is not None, "Commitment file required")
                verify(raw, salt, args.commitment.read_bytes())
                print("Exact bytes match commitment; publication time and blindness are unverified.")
    except ValidationError as error:
        parser.exit(1, "Validation failed: " + str(error) + ". No private content is printed.\n")
    except (OSError, ValueError, TypeError, RecursionError):
        parser.exit(1, "Invalid sample, salt, commitment, or file access; no private content is printed.\n")


if __name__ == "__main__":
    main()
