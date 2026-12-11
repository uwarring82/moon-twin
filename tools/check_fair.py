"""Verify the research metadata and the hashes of bundled visual assets offline."""

import csv
import hashlib
import json
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]


def require_file(reference):
    url = urlsplit(reference)
    if url.scheme == "https":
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
    return len(root["hasPart"])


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
    print(f"Verified {check_crate()} research metadata links and {check_assets()} asset records.")
