"""Verify generated evidence metadata, cross-references and byte integrity offline.

No network access or optional Python packages are needed. The small JSON Schema
interpreter below implements exactly the validation keywords used by our three
published schemas and rejects unsupported keywords; it is not a general-purpose
Draft 2020-12 implementation.
"""

import csv
import gzip
import hashlib
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

import build_metadata

ROOT = Path(__file__).resolve().parents[1]


def require_file(reference):
    url = urlsplit(reference)
    if url.scheme in {"http", "https"}:
        if not url.netloc:
            raise ValueError(f"Incomplete https reference: {reference}")
        return
    path = (ROOT / url.path).resolve()
    if url.scheme or not path.is_relative_to(ROOT) or not path.is_file():
        raise ValueError(f"Unresolved repository file: {reference}")


def check_crate():
    crate = json.loads((ROOT / "ro-crate-metadata.json").read_text())
    graph = crate["@graph"]
    entities = {entity["@id"]: entity for entity in graph}
    if len(entities) != len(graph):
        raise ValueError("Duplicate identifiers in RO-Crate metadata")
    root_id = entities["ro-crate-metadata.json"]["about"]["@id"]
    root = entities[root_id]
    require_file(root["license"]["@id"])
    for part in root["hasPart"]:
        identifier = part["@id"]
        if not entities[identifier]["name"]:
            raise ValueError(f"Missing RO-Crate component name: {identifier}")
        require_file(identifier)
        entity = entities[identifier]
        checksum = entities[entity["http://spdx.org/rdf/terms#checksum"]["@id"]]
        if checksum["http://spdx.org/rdf/terms#algorithm"]["@id"] != "http://spdx.org/rdf/terms#checksumAlgorithm_sha256":
            raise ValueError(f"Wrong checksum algorithm for {identifier}")
        if hashlib.sha256((ROOT / identifier).read_bytes()).hexdigest() != checksum["http://spdx.org/rdf/terms#checksumValue"]:
            raise ValueError(f"RO-Crate SHA-256 mismatch: {identifier}")
    def references(value):
        if isinstance(value, dict):
            if set(value) == {"@id"}:
                yield value["@id"]
            else:
                for child in value.values():
                    yield from references(child)
        elif isinstance(value, list):
            for child in value:
                yield from references(child)
    missing = set(references(graph)) - set(entities)
    if missing:
        raise ValueError(f"Undescribed RO-Crate entities: {sorted(missing)}")
    return len(root["hasPart"])


def validate_schema(value, schema, where="$"):
    supported = {"$schema", "$id", "title", "description", "type", "required", "properties",
                 "additionalProperties", "items", "minLength", "minItems", "pattern", "const", "enum"}
    unsupported = set(schema) - supported
    if unsupported:
        raise ValueError(f"Unsupported schema keyword(s): {unsupported}")
    tests = {"null": lambda v: v is None, "string": lambda v: isinstance(v, str),
             "number": lambda v: type(v) in {int, float}, "integer": lambda v: type(v) is int,
             "object": lambda v: isinstance(v, dict), "array": lambda v: isinstance(v, list),
             "boolean": lambda v: isinstance(v, bool)}
    kinds = schema.get("type", [])
    if isinstance(kinds, str):
        kinds = [kinds]
    if kinds and not any(tests[k](value) for k in kinds):
        raise ValueError(f"{where}: expected {kinds}")
    if "const" in schema and value != schema["const"]:
        raise ValueError(f"{where}: unexpected constant")
    if "enum" in schema and value not in schema["enum"]:
        raise ValueError(f"{where}: not in allowed values")
    if isinstance(value, dict):
        missing = set(schema.get("required", [])) - set(value)
        if missing:
            raise ValueError(f"{where}: missing fields {sorted(missing)}")
        properties = schema.get("properties", {})
        extras = set(value) - set(properties)
        if schema.get("additionalProperties") is False and extras:
            raise ValueError(f"{where}: unknown fields {sorted(extras)}")
        for key, child in value.items():
            rule = properties.get(key, schema.get("additionalProperties", True))
            if isinstance(rule, dict):
                validate_schema(child, rule, where + "/" + key)
    if isinstance(value, list):
        if len(value) < schema.get("minItems", 0):
            raise ValueError(f"{where}: too few items")
        for i, child in enumerate(value):
            if "items" in schema:
                validate_schema(child, schema["items"], f"{where}/{i}")
    if isinstance(value, str):
        if len(value) < schema.get("minLength", 0) or "pattern" in schema and not re.search(schema["pattern"], value):
            raise ValueError(f"{where}: invalid string")


def check_orcid(orcid):
    if not re.fullmatch(r"https://orcid.org/\d{4}-\d{4}-\d{4}-\d{3}[\dX]", orcid):
        raise ValueError("An ORCID must be a complete HTTPS identifier")
    digits = orcid.rsplit("/", 1)[1].replace("-", "")
    total = 0
    for digit in digits[:-1]:
        total = (total + int(digit)) * 2
    check = (12 - total % 11) % 11
    if digits[-1] != ("X" if check == 10 else str(check)):
        raise ValueError("ORCID checksum is invalid")


def check_generated():
    stale = [path for path, content in build_metadata.build().items()
             if not (ROOT / path).is_file() or (ROOT / path).read_bytes() != content]
    if stale:
        raise ValueError("Run python3 -B tools/build_metadata.py after updating source records: " + ", ".join(stale))
    documents = {}
    for name in ("sources", "assumptions", "inventory"):
        document = json.loads((ROOT / f"data/metadata/{name}.json").read_text())
        schema = json.loads((ROOT / f"schemas/{name}.schema.json").read_text())
        validate_schema(document, schema)
        for item in document["inputs"]:
            require_file(item["path"])
            if hashlib.sha256((ROOT / item["path"]).read_bytes()).hexdigest() != item["sha256"]:
                raise ValueError("Metadata input hash mismatch: " + item["path"])
        documents[name] = document
    sources = documents["sources"]["records"]
    ids = {record["id"] for record in sources}
    urls = {record["url"] for record in sources}
    if len(ids) != len(sources) or len(urls) != len(sources):
        raise ValueError("Duplicate source identifier or canonical URL")
    catalogue_ids = {row["id"] for row in build_metadata.read_tsv("data/sources.tsv")}
    exported_ids = {entry["id"] for record in sources for entry in record["catalogue_entries"]}
    if catalogue_ids != exported_ids:
        raise ValueError("Source catalogue coverage is incomplete")
    for record in sources:
        for occurrence in record["occurrences"]:
            require_file(occurrence["path"])
            lines = (ROOT / occurrence["path"]).read_text().splitlines()
            if not 1 <= occurrence["line"] <= len(lines):
                raise ValueError("Source occurrence has an invalid line number")
    def check_source_ids(record):
        if set(record.get("source_ids", [])) - ids:
            raise ValueError("Unresolved source identifier: " + record["id"])
    inventory = documents["inventory"]["records"]
    paths = {record["path"] for record in inventory}
    if len(paths) != len(inventory):
        raise ValueError("Duplicate input path")
    for record in inventory:
        require_file(record["path"])
        check_source_ids(record)
        content = (ROOT / record["path"]).read_bytes()
        if hashlib.sha256(content).hexdigest() != record["sha256"] or len(content) != record["size_bytes"]:
            raise ValueError("Input byte integrity failure: " + record["path"])
        for native in record["native_metadata"]:
            require_file(native["path"])
            declaration = native.get("record")
            if isinstance(declaration, dict) and "sha256" in declaration:
                if "code" in declaration:
                    require_file(declaration["code"])
                    if hashlib.sha256((ROOT / declaration["code"]).read_bytes()).hexdigest() != declaration["sha256"]:
                        raise ValueError("Transformation code checksum mismatch: " + record["path"])
                    continue
                stored_hash = declaration.get("stored_sha256", declaration["sha256"])
                if hashlib.sha256(content).hexdigest() != stored_hash:
                    raise ValueError("Native manifest checksum mismatch: " + record["path"])
                if declaration.get("compression") == "gzip":
                    raw = gzip.decompress(content)
                    if hashlib.sha256(raw).hexdigest() != declaration["sha256"] or len(raw) != declaration["byte_length"]:
                        raise ValueError("Uncompressed input mismatch: " + record["path"])
        for key in ("coordinate_frame", "observation_time", "retrieved", "rights"):
            if record[key] is None and not record["metadata_gaps"].get(key):
                raise ValueError("Unexplained missing input metadata: " + record["path"])
    assumptions = documents["assumptions"]
    entry_ids = []
    for section in assumptions["sections"]:
        require_file(section["location"])
        check_source_ids(section)
        for entry in section["entries"]:
            entry_ids.append(entry["id"])
            check_source_ids(entry)
            for path in entry["repository_links"]:
                require_file(path)
    if len(entry_ids) != len(set(entry_ids)):
        raise ValueError("Duplicate assumption identifier")
    for parameter in assumptions["body_parameters"]:
        if parameter["source_id"] not in ids:
            raise ValueError("Unresolved parameter source")
    project = json.loads((ROOT / "data/metadata/project.json").read_text())
    check_orcid(project["maintainer"]["orcid"])
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", project["maintainer"]["email"]):
        raise ValueError("Invalid maintainer email")
    return len(sources), len(inventory), len(entry_ids)


def check_assets():
    with (ROOT / "data/asset-provenance.tsv").open(newline="") as manifest:
        rows = list(csv.DictReader(manifest, delimiter="\t"))
    declared = set()
    for row in rows:
        path = row["path"]
        require_file(path)
        if path in declared or not all(row[key].strip() for key in (
                "product", "credit", "processing", "rights", "source", "rights_reference")):
            raise ValueError(f"Duplicate or incomplete asset record: {path}")
        declared.add(path)
        for field in ("source", "rights_reference"):
            require_file(row[field])
        digest = hashlib.sha256((ROOT / path).read_bytes()).hexdigest()
        if digest != row["sha256"]:
            raise ValueError(f"Asset SHA-256 mismatch: {path}")
    assets = [p for p in (ROOT / "explorer/assets").iterdir()
              if p.is_file() and not p.name.startswith(("CREDITS.", "LICENSE."))]
    libraries = [p for p in (ROOT / "explorer/vendor").iterdir()
                 if p.is_file() and not p.name.startswith("LICENSE.")]
    images = [p for p in (ROOT / "docs").iterdir() if p.suffix in {".png", ".webp"}]
    dossiers = list((ROOT / "archive/moonshots").rglob("*.md"))
    tours = [p for p in (ROOT / "tours").iterdir() if p.suffix in {".mp4", ".webp", ".vtt"}]
    shipped_files = assets + libraries + images + dossiers + tours
    missing = {p.relative_to(ROOT).as_posix() for p in shipped_files} - declared
    if missing:
        raise ValueError(f"Missing provenance for {sorted(missing)}")
    return len(declared)


if __name__ == "__main__":
    sources, inputs, assumptions = check_generated()
    print(f"Verified {sources} source links, {inputs} input records, {assumptions} assumption entries, "
          f"{check_crate()} RO-Crate files and {check_assets()} asset records.")
