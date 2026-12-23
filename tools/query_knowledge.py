"""Deterministic, offline lexical retrieval over the curated knowledge snapshot.

This module retrieves claims and their complete evidence/limitations; it does not
generate answers, infer new facts, query live feeds, or assign confidence. Source
hashes are retained verbatim; the knowledge build/check verifies source bytes.
Rank titles, statements, entity names, aliases and curated keywords. For media
queries, also match linked exhibit titles, labels and media kinds.
Evidence excerpts and repeated limitation text do not create incidental matches.
"""

import argparse
from collections import Counter
from copy import deepcopy
from datetime import datetime, timezone
import json
import math
from pathlib import Path
import re
import sys


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_INDEX = ROOT / "knowledge/search-index.json"
MODES = {"now", "replay", "sandbox"}
TEMPORAL_BASES = {"historical-state", "observation-coverage"}
FIELDS = {"title": 4, "entity_name": 3, "aliases": 3, "keywords": 4, "statement": 1}
# A disclosed lexical heuristic: reject matches supported by less than half of
# the query's inverse-document-frequency weight. This is not a confidence gate.
MIN_QUERY_TERM_COVERAGE = 0.5
MEDIA_TERMS = {"photo", "image", "panorama", "camera", "spectrum", "exhibit", "artifact", "illustration"}
STOPWORDS = set("""
a an the and or but if as at by for from in into of on onto to with without against
about am are be been being can could did do does had has have is may might
must shall should was were will would i me my mine our ours we you your yours
he her hers him his it its itself she their theirs them they this that these
those there here what which who whom whose how when where why whether please
tell explain find show give know see still currently current now today information
""".split())
# Small, disclosed spelling/vocabulary normalizations, not a semantic model.
TOKEN_ALIASES = {
    "photograph": "photo", "picture": "image", "photography": "photo",
    "travelled": "travel", "traveled": "travel",
    "standing": "upright", "stand": "upright", "modeled": "modelled",
    "archived": "archive", "covered": "cover", "coverage": "cover",
    "measured": "measure", "measurement": "measure",
    "validated": "validate", "validation": "validate",
    "calibrated": "calibrate", "calibration": "calibrate",
}
UTC_PATTERN = re.compile(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})\Z")


def parse_utc(value, label="utc"):
    """Accept a timestamp with an explicit UTC offset and normalize to UTC."""
    if not isinstance(value, str) or not UTC_PATTERN.fullmatch(value):
        raise ValueError(f"{label} must be an RFC3339 timestamp with an explicit timezone")
    try:
        parsed = datetime.fromisoformat(value[:-1] + "+00:00" if value.endswith("Z") else value)
        if parsed.utcoffset() is None:
            raise ValueError("missing timezone")
        return parsed.astimezone(timezone.utc)
    except (ValueError, OverflowError) as error:
        raise ValueError(f"{label} is not a valid timezone-aware timestamp") from error


def tokens(text):
    result = set()
    for token in re.findall(r"[a-z0-9]+", text.casefold()):
        if token in STOPWORDS:
            continue
        if len(token) > 4 and token.endswith("ies"):
            token = token[:-3] + "y"
        elif len(token) > 4 and token.endswith("s") and not token.endswith(("ss", "us", "is")):
            token = token[:-1]
        token = TOKEN_ALIASES.get(token, token)
        result.add(token)
    return result


def _text(record, key, label):
    value = record.get(key)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{label}.{key} must be a nonempty string")
    return value


def _strings(record, key, label):
    value = record.get(key)
    if not isinstance(value, list) or any(not isinstance(item, str) or not item.strip() for item in value):
        raise ValueError(f"{label}.{key} must be a list of nonempty strings")
    return value


def validate_index(index):
    """Reject malformed retrieval input before filtering or producing results."""
    if not isinstance(index, dict):
        raise ValueError("index must be an object")
    try:
        json.dumps(index, allow_nan=False)
    except (TypeError, ValueError) as error:
        raise ValueError("index must contain finite JSON-compatible values") from error
    _text(index, "schema_version", "index")
    _text(index, "snapshot_id", "index")
    if not index.get("scope"):
        raise ValueError("index.scope must declare the search scope")
    if "coverage_note" in index:
        _text(index, "coverage_note", "index")
    claims = index.get("claims")
    if not isinstance(claims, list):
        raise ValueError("index.claims must be a list")
    ids, intervals = set(), {}
    for position, claim in enumerate(claims):
        label = f"index.claims[{position}]"
        if not isinstance(claim, dict):
            raise ValueError(f"{label} must be an object")
        for key in ("id", "entity_id", "entity_name", "title", "statement", "evidence_type", "url"):
            _text(claim, key, label)
        if not isinstance(claim.get("artifacts", []), list):
            raise ValueError(f"{label}.artifacts must be a list")
        for exhibit in claim.get("artifacts", []):
            if not isinstance(exhibit, dict):
                raise ValueError(f"{label}.artifacts must contain exhibit records")
            for key in ("url", "source", "image", "label", "title", "kind"):
                _text(exhibit, key, label + ".artifacts")
        if claim["id"] in ids:
            raise ValueError(f"duplicate claim id: {claim['id']}")
        ids.add(claim["id"])
        for key in ("aliases", "keywords", "limitations", "related_claims"):
            _strings(claim, key, label)
        if not isinstance(claim.get("assessment"), (str, dict)) or not claim["assessment"]:
            raise ValueError(f"{label}.assessment must retain its stated assessment")
        for key in ("uncertainty", "applicability"):
            if not isinstance(claim.get(key), dict):
                raise ValueError(f"{label}.{key} must be an object")
            _text(claim[key], "note", f"{label}.{key}")
        _text(claim["uncertainty"], "status", f"{label}.uncertainty")
        applicability = claim["applicability"]
        _text(applicability, "time_basis", f"{label}.applicability")
        if "site" not in applicability:
            raise ValueError(f"{label}.applicability.site must be declared")
        modes = _strings(applicability, "modes", f"{label}.applicability")
        if not set(modes) <= MODES:
            raise ValueError(f"{label}.applicability.modes contains an unknown mode")
        bounds = []
        for key in ("valid_from", "valid_until"):
            if key not in applicability:
                raise ValueError(f"{label}.applicability.{key} must be explicit, including null")
            value = applicability[key]
            bounds.append(None if value is None else parse_utc(value, f"{label}.applicability.{key}"))
        if bounds[0] is not None and bounds[1] is not None and bounds[0] >= bounds[1]:
            raise ValueError(f"{label} has an empty or reversed validity interval")
        intervals[claim["id"]] = bounds
        evidence = claim.get("evidence")
        if not isinstance(evidence, list) or not evidence:
            raise ValueError(f"{label}.evidence must contain the retained evidence records")
        for number, item in enumerate(evidence):
            evidence_label = f"{label}.evidence[{number}]"
            if not isinstance(item, dict):
                raise ValueError(f"{evidence_label} must be an object")
            for key in ("path", "kind", "sha256", "excerpt", "relation", "url"):
                _text(item, key, evidence_label)
            if not re.fullmatch(r"[0-9a-f]{64}", item["sha256"]):
                raise ValueError(f"{evidence_label}.sha256 must be a SHA-256 hex digest")
            # Empty text locators use the exact retained excerpt; an empty JSON
            # pointer designates the document root. Neither means absent data.
            if not isinstance(item.get("locator"), (str, dict)):
                raise ValueError(f"{evidence_label}.locator must locate the retained evidence")
            _strings(item, "source_ids", evidence_label)
            if not isinstance(item.get("source_urls"), list):
                raise ValueError(f"{evidence_label}.source_urls must be a list")
            for source in item["source_urls"]:
                if isinstance(source, dict):
                    for key in ("id", "url", "title"):
                        _text(source, key, f"{evidence_label}.source_urls")
                elif not isinstance(source, str) or not source.strip():
                    raise ValueError(f"{evidence_label}.source_urls contains an invalid source")
    return intervals


def _applicability(claim, bounds, requested_utc, mode):
    applicability = claim["applicability"]
    if mode is not None and mode not in applicability["modes"]:
        return None
    note = applicability["note"]
    if applicability["time_basis"] == "model-capability":
        return "model-capability", "Describes this model snapshot; not a measurement at the requested UTC. " + note
    if applicability["time_basis"] not in TEMPORAL_BASES:
        return "unknown", "Temporal applicability is not established by this record. " + note
    if requested_utc is None:
        return "not-evaluated", "No UTC filter supplied; retain the stated time conditions. " + note
    lower, upper = bounds
    if (lower is not None and requested_utc < lower) or (upper is not None and requested_utc >= upper):
        return None
    if lower is None and upper is None:
        return "unknown", "No time boundaries are known; no claim of temporal coverage is inferred. " + note
    if lower is None or upper is None:
        return "partly-specified", "UTC is not excluded by the stated boundaries; one boundary is unspecified. " + note
    return "within-declared-interval", "UTC lies within the declared half-open interval [valid_from, valid_until). " + note


def exhibit_terms(exhibit):
    terms = tokens(" ".join(exhibit[k] for k in ("title", "label", "kind")))
    if terms & {"camera", "panorama", "photo"}:
        terms.update(("photo", "image"))
    return terms | {"artifact", "exhibit"}


def search(index, query, *, entity=None, utc=None, mode=None, limit=5):
    """Return ranked claims with evidence intact, or an explicit no-match result.

    Entity IDs and observing modes are exact filters. UTC filters apply only to
    historical-state and observation-coverage records with stated boundaries.
    Lexical scores are weighted token overlaps with inverse document frequency;
    they are not probabilities, scientific confidence or accuracy estimates.
    At least half the query-term weight must match to reject incidental overlap.
    """
    intervals = validate_index(index)
    if not isinstance(query, str) or not query.strip():
        raise ValueError("query must be a nonempty string")
    if isinstance(limit, bool) or not isinstance(limit, int) or limit < 1:
        raise ValueError("limit must be a positive integer")
    if mode is not None and (not isinstance(mode, str) or mode not in MODES):
        raise ValueError("mode must be now, replay or sandbox")
    known_entities = {claim["entity_id"] for claim in index["claims"]}
    if entity is not None and (not isinstance(entity, str) or entity not in known_entities):
        raise ValueError("entity must be an exact entity_id present in the index")
    requested_utc = None if utc is None else parse_utc(utc)
    query_tokens = tokens(query)
    subject = {word for word in query_tokens - MEDIA_TERMS if not word.isnumeric()}
    weights = FIELDS.copy()
    if query_tokens & MEDIA_TERMS:
        weights["artifacts"] = 4
    documents, frequency = [], Counter()
    for claim in index["claims"]:
        fields = {key: tokens(" ".join(claim[key]) if isinstance(claim[key], list) else claim[key]) for key in FIELDS}
        if "artifacts" in weights:
            fields["artifacts"] = set().union(*(exhibit_terms(a) for a in claim.get("artifacts", [])))
        frequency.update(set().union(*fields.values()))
        documents.append((claim, fields))
    term_weights = {token: 1 + math.log((len(documents) + 1) / (frequency[token] + 1)) for token in sorted(query_tokens)}
    query_weight = sum(term_weights.values())
    results = []
    for claim, fields in documents:
        if entity is not None and claim["entity_id"] != entity:
            continue
        applicable = _applicability(claim, intervals[claim["id"]], requested_utc, mode)
        if applicable is None:
            continue
        matched = query_tokens & set().union(*fields.values())
        # A generic media word alone must not satisfy a named-subject request.
        if not matched or ("artifacts" in weights and subject and not matched & subject):
            continue
        if sum(term_weights[token] for token in sorted(matched)) / query_weight < MIN_QUERY_TERM_COVERAGE:
            continue
        score = sum(weight * sum(term_weights[token] for token in sorted(query_tokens & fields[key]))
                    for key, weight in weights.items())
        result = deepcopy(claim)
        result.update(score=round(score, 6), matched_terms=sorted(matched),
                      relevance_reason="Lexical matches: " + ", ".join(sorted(matched)) + ". Matched fields: "
                      + ", ".join(key for key in weights if query_tokens & fields[key])
                      + ". At least half the query-term weight matches; this is a lexical heuristic.",
                      applicability_status=applicable[0], applicability_reason=applicable[1])
        results.append(result)
    results.sort(key=lambda result: (-result["score"], result["id"]))
    # Surface distinct exhibits only from the returned claims, so entity,
    # time and observation-mode restrictions apply to these links as well.
    artifacts = {}
    if "artifacts" in weights:
        for claim in results[:limit]:
            for exhibit in claim.get("artifacts", []):
                matched = query_tokens & exhibit_terms(exhibit)
                if matched & MEDIA_TERMS and (not subject or matched & subject):
                    artifacts[exhibit["url"]] = dict(exhibit, matched_terms=sorted(matched))
    return {
        "status": "results" if results else "no-match",
        "artifact_results": sorted(artifacts.values(), key=lambda a: (-len(a["matched_terms"]), a["url"]))[:limit],
        "snapshot_id": index["snapshot_id"],
        "query": query.strip(),
        "context": {"entity": entity, "utc": requested_utc.isoformat().replace("+00:00", "Z") if requested_utc else None,
                    "mode": mode, "limit": limit, "scope": deepcopy(index["scope"])},
        "results": results[:limit],
        "coverage_note": index.get("coverage_note", "Only curated claims in this snapshot are searched. "
                         "No-match does not prove that evidence is absent.") + " Scores express lexical relevance, not confidence. "
                         "No live observations or new physical inference are supplied.",
    }


def _unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON key: {key}")
        result[key] = value
    return result


def load_index(path):
    with Path(path).open(encoding="utf-8") as handle:
        return json.load(handle, object_pairs_hook=_unique_object, parse_constant=_invalid_constant)


def _invalid_constant(value):
    raise ValueError(f"invalid JSON constant: {value}")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("query", help="English lexical query; no model or network call")
    parser.add_argument("--index", type=Path, default=DEFAULT_INDEX)
    parser.add_argument("--entity", help="exact entity ID in the snapshot")
    parser.add_argument("--utc", help="RFC3339 timestamp with an explicit timezone")
    parser.add_argument("--mode", choices=sorted(MODES))
    parser.add_argument("--limit", type=int, default=5)
    args = parser.parse_args(argv)
    try:
        result = search(load_index(args.index), args.query, entity=args.entity, utc=args.utc, mode=args.mode, limit=args.limit)
    except (OSError, ValueError) as error:
        print(json.dumps({"status": "error", "error": str(error)}, ensure_ascii=False), file=sys.stderr)
        return 2
    print(json.dumps(result, indent=2, ensure_ascii=False, allow_nan=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
