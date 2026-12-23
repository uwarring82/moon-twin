"""Deterministic, offline exports of the existing Moon Twin evidence registers.

The TSVs, native labels, body parameters and assumptions HTML remain authoritative.
This program indexes their contents; it does not infer a licence, uncertainty,
instrument calibration, physical ontology or upstream machine readability.
"""

import argparse
import ast
import csv
import hashlib
import html
from html.parser import HTMLParser
import io
import ipaddress
import json
from pathlib import Path
import re
from urllib.parse import unquote, urldefrag, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
OUTPUTS = ("data/metadata/sources.json", "data/metadata/assumptions.json",
           "data/metadata/inventory.json", "ro-crate-metadata.json", "CITATION.cff")
TEXT_SUFFIXES = {".md", ".html", ".json", ".csv", ".tsv", ".xml", ".lbl", ".txt", ".cff", ".history"}
PROJECT_DIRS = {"globe", "data", "docs", "explorer", "tools", "tours", "archive", "schemas", ".github", "benchmarks", "knowledge", "evals"}
MIME = {".cjs": "text/javascript", ".mjs": "text/javascript", ".js": "text/javascript", ".py": "text/x-python",
        ".md": "text/markdown", ".tsv": "text/tab-separated-values",
        ".cff": "application/yaml", ".i16": "application/octet-stream",
        ".img": "application/octet-stream", ".lbl": "text/plain",
        ".vtt": "text/vtt", ".glb": "model/gltf-binary", ".bin": "application/octet-stream",
        ".json": "application/json", ".jsonld": "application/ld+json", ".jsonl": "application/x-ndjson",
        ".xml": "application/xml", ".gz": "application/gzip",
        ".html": "text/html", ".css": "text/css", ".csv": "text/csv", ".txt": "text/plain",
        ".yml": "application/yaml", ".yaml": "application/yaml", ".png": "image/png",
        ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4",
        ".pdf": "application/pdf",
        ".svg": "image/svg+xml", ".history": "text/plain"}


def media_type(path):
    # Do not use the platform MIME database: its defaults differ across CI and
    # research machines and would make identical source bytes export differently.
    if Path(path).name.startswith("LICENSE") or Path(path).name in {".gitignore", ".gitattributes"}:
        return "text/plain"
    return {".zip": "application/zip", ".prj": "text/plain", ".glb": "model/gltf-binary"}.get(
        Path(path).suffix.lower(), MIME.get(Path(path).suffix.lower(), "application/octet-stream"))


def encoded(value):
    return (json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + "\n").encode("utf-8")


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_json(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


def read_tsv(path):
    with (ROOT / path).open(encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle, delimiter="\t"))


def files():
    """The distributable source tree, also usable from a Git-free archive."""
    result = []
    for path in ROOT.rglob("*"):
        rel = path.relative_to(ROOT)
        if not path.is_file() or any(p in {".git", "__pycache__", "node_modules"} for p in rel.parts):
            continue
        if path.suffix in {".pyc", ".pyo"} or path.name == ".DS_Store":
            continue
        if len(rel.parts) == 1 or rel.parts[0] in PROJECT_DIRS:
            result.append(rel.as_posix())
    return sorted(result)


def normalize_url(value):
    # Keep query bytes and DOIs intact. Fragments are retained in each occurrence.
    return urldefrag(html.unescape(value))[0]


def loopback_url(value):
    """Recognize local reproduction hosts without resolving external names."""
    host = (urlsplit(value).hostname or "").lower().rstrip(".")
    if host == "localhost" or host.endswith(".localhost"):
        return True
    try:
        address = ipaddress.ip_address(host)
    except ValueError:
        return False
    mapped = getattr(address, "ipv4_mapped", None)
    return address.is_loopback or (mapped is not None and mapped.is_loopback)


def external_urls(text):
    for match in re.finditer(r"https?://[^\s<>\"`\\]+", html.unescape(text)):
        value = match.group().rstrip(".,;:*|\\")
        while value and value[-1] in ")]}":
            left = {")": "(", "]": "[", "}": "{"}[value[-1]]
            if value.count(value[-1]) <= value.count(left):
                break
            value = value[:-1]
        value = value.rstrip("'")
        if value and urlsplit(value).netloc and not loopback_url(value):
            yield value


def reference_lines(path):
    contents = (ROOT / path).read_text(encoding="utf-8")
    if Path(path).suffix in {".csv", ".tsv"}:
        # A comma may separate two source cells or legitimately belong to a URL.
        # The CSV parser distinguishes those cases; a whole-row URL regex cannot.
        reader = csv.reader(io.StringIO(contents, newline=""), delimiter="\t" if path.endswith(".tsv") else ",")
        previous_line = 0
        for row in reader:
            yield previous_line + 1, "\n".join(row)
            previous_line = reader.line_num
    elif Path(path).suffix == ".py":
        # Literal strings preserve code delimiters and query commas correctly.
        tree = ast.parse(contents, filename=path)
        for node in ast.walk(tree):
            if isinstance(node, ast.Constant) and isinstance(node.value, str):
                yield node.lineno, node.value
    elif Path(path).suffix in {".js", ".mjs"}:
        for number, line in enumerate(contents.splitlines(), 1):
            for match in re.finditer(r"(['\"])(https?://[^'\"\s]*)\1", line):
                yield number, match.group(2)
    else:
        yield from enumerate(contents.splitlines(), 1)


def metadata_document(schema, inputs):
    return {"$schema": f"../../schemas/{schema}.schema.json", "schema_version": "1.0.0",
            "generated_by": {"path": "tools/build_metadata.py", "sha256": digest(Path(__file__))},
            "inputs": [{"path": p, "sha256": digest(ROOT / p)} for p in sorted(set(inputs))]}


class Assumptions(HTMLParser):
    """Preserve section/definition structure without guessing meanings from prose."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.sections = []
        self.section = None
        self.entry = None
        self.capture = None
        self.buffers = {"heading": [], "title": [], "text": []}
        self.data = None
        self.link = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "section" and attrs.get("id"):
            self.section = {"id": attrs["id"], "title": "", "entries": [], "links": []}
            self.sections.append(self.section)
        if self.section is None:
            return
        if tag == "h2":
            self.capture = "heading"
            self.buffers["heading"] = []
        elif tag == "dt":
            self.entry = {"title": "", "paragraphs": [], "parameters": [], "links": []}
            self.section["entries"].append(self.entry)
            self.capture = "title"
            self.buffers["title"] = []
        elif tag == "dd":
            self.capture = "text"
            self.buffers["text"] = []
        elif tag == "a" and attrs.get("href"):
            self.link = {"href": attrs["href"], "label": ""}
            self.section["links"].append(self.link)
            if self.entry is not None and self.capture == "text":
                self.entry["links"].append(self.link)
        elif tag == "data" and self.entry is not None:
            self.data = {"id": attrs.get("id"), "value": attrs.get("value"), "display": "",
                         "unit": attrs.get("data-unit")}
            self.entry["parameters"].append(self.data)

    def handle_data(self, value):
        if self.capture:
            self.buffers[self.capture].append(value)
        if self.link is not None:
            self.link["label"] += value
        if self.data is not None:
            self.data["display"] += value

    def handle_endtag(self, tag):
        if self.section is None:
            return
        if tag == "h2":
            self.section["title"] = " ".join("".join(self.buffers["heading"]).split())
            self.capture = None
        elif tag == "dt":
            self.entry["title"] = " ".join("".join(self.buffers["title"]).split())
            self.capture = None
        elif tag == "dd":
            self.entry["paragraphs"].append(" ".join("".join(self.buffers["text"]).split()))
            self.capture = None
        elif tag == "a":
            self.link = None
        elif tag == "data":
            self.data = None
        elif tag == "section":
            self.section = self.entry = self.capture = None


def source_export(paths, catalogue, assets):
    records = {}
    inputs = set()

    def ensure(url):
        canonical = normalize_url(url)
        if canonical not in records:
            records[canonical] = {"id": "url-" + hashlib.sha256(canonical.encode()).hexdigest()[:20],
                                  "url": canonical, "catalogue_entries": [], "occurrences": [],
                                  "bundled_derivative_rights": []}
        return records[canonical]

    for row in catalogue:
        record = ensure(row["url"])
        if not record["catalogue_entries"]:
            record["id"] = row["id"]
        record["catalogue_entries"].append(dict(row))
    for path in paths:
        if path in OUTPUTS or path.startswith("data/metadata/") and path != "data/metadata/project.json":
            continue
        # Knowledge outputs repeat maintained citations; they are not new
        # scientific source occurrences. Evaluation fixtures are tests.
        if path.startswith(("knowledge/", "evals/")) or path in {"llms.txt", "sitemap.xml"}:
            continue
        is_implementation = Path(path).suffix in {".py", ".mjs", ".js"}
        if Path(path).suffix not in TEXT_SUFFIXES and not is_implementation:
            continue
        if is_implementation and (path.startswith("explorer/vendor/") or Path(path).name.startswith("check_") or
                                  Path(path).name in {"build_metadata.py", "build_knowledge.py", "query_knowledge.py",
                                                     "build_mission_guide.py", "build_mission_gallery.py",
                                                     "smoke_browser.mjs", "record_tour.mjs"}):
            continue
        inputs.add(path)
        for line_number, line in reference_lines(path):
            for url in sorted(set(external_urls(line))):
                ensure(url)["occurrences"].append({"path": path, "line": line_number, "url": url,
                    "context": "historical_archive" if path.startswith("archive/") else
                               "implementation_reference" if is_implementation else "repository_reference"})
    for row in assets:
        if urlsplit(row["source"]).scheme in {"http", "https"}:
            ensure(row["source"])["bundled_derivative_rights"].append({
                "path": row["path"], "terms": row["rights"], "reference": row["rights_reference"]})
    for record in records.values():
        record["occurrences"].sort(key=lambda occurrence: (occurrence["path"], occurrence["line"], occurrence["url"]))
        parsed = urlsplit(record["url"])
        record["doi"] = unquote(parsed.path.lstrip("/")) if parsed.netloc.lower() in {"doi.org", "dx.doi.org"} else None
        record["publisher"] = record["catalogue_entries"][0]["publisher"] if record["catalogue_entries"] else None
        record["title"] = record["catalogue_entries"][0]["product"] if record["catalogue_entries"] else None
        record["evidence_status"] = "catalogued" if record["catalogue_entries"] else "citation_only_not_independently_vetted"
        record["upstream_license"] = None
        record["upstream_content_machine_readability"] = "not_verified"
        record["metadata_gaps"] = {
            "upstream_license": "No licence is inferred from public availability; bundled derivative terms are recorded separately.",
            "upstream_content_machine_readability": "This index makes citations machine-readable; it does not verify that an external page, PDF or image is machine-actionable."}
        if record["publisher"] is None:
            record["metadata_gaps"]["publisher"] = "Not recorded in the curated source catalogue."
        if record["title"] is None:
            record["metadata_gaps"]["title"] = "Not recorded in the curated source catalogue."
        if record["doi"] is None:
            record["metadata_gaps"]["doi"] = "No DOI is identified by this registered URL; one may exist elsewhere."
    document = metadata_document("sources", inputs)
    document["scope"] = "HTTP(S) citations in project prose, native text labels and data registries, plus literal source URLs in project implementation. Automatically extracted localhost and loopback URLs are local reproduction routes, not source citations, and are excluded. Test harnesses, generated exports and vendor source internals are excluded; their distributed source/rights records remain indexed. Dynamically assembled requests must be retained in the observation manifests. Archive citations remain historical, unverified references."
    document["records"] = sorted(records.values(), key=lambda row: row["id"])
    return document, {url: row["id"] for url, row in records.items()}


def source_ids_for(text, url_ids):
    return sorted({url_ids[normalize_url(url)] for url in external_urls(text) if normalize_url(url) in url_ids})


def declared_source_ids(value, aliases):
    result = set()
    if isinstance(value, dict):
        for key, child in value.items():
            if key in {"source", "source_id", "reference_id"} and isinstance(child, str) and child in aliases:
                result.add(aliases[child])
            elif key == "source_ids" and isinstance(child, list):
                result.update(aliases[s] for s in child if isinstance(s, str) and s in aliases)
            result.update(declared_source_ids(child, aliases))
    elif isinstance(value, list):
        for child in value:
            result.update(declared_source_ids(child, aliases))
    return result


def local_reference(name, manifest, relative_first=False):
    """Resolve declared paths without allowing references outside the archive."""
    choices = [ROOT / name, ROOT / Path(manifest).parent / name]
    if relative_first:
        choices.reverse()
    for candidate in choices:
        resolved = candidate.resolve()
        if resolved.is_relative_to(ROOT) and resolved.is_file():
            return resolved.relative_to(ROOT).as_posix()
    return None


def manifest_records(paths):
    """Follow explicit file+checksum records, retaining each native declaration."""
    result = {}
    def walk(value, manifest, pointer=""):
        if isinstance(value, dict):
            name = value.get("file", value.get("path", value.get("raw_path")))
            if isinstance(name, str) and isinstance(value.get("sha256"), str):
                # Observation raw_path is relative to its containing manifest.
                # Benchmark path is repository-relative; retain that convention.
                target = local_reference(name, manifest, relative_first="raw_path" in value)
                if target:
                    result.setdefault(target, []).append({"path": manifest, "pointer": pointer or "/", "record": value})
            for key, child in value.items():
                walk(child, manifest, pointer + "/" + key.replace("~", "~0").replace("/", "~1"))
        elif isinstance(value, list):
            for i, child in enumerate(value):
                walk(child, manifest, pointer + "/" + str(i))
    for path in paths:
        is_data = path.startswith("data/") and not path.startswith("data/metadata/") and path.endswith(".json")
        is_benchmark_manifest = path.startswith("benchmarks/fixtures/") and Path(path).name == "manifest.json"
        if is_data or is_benchmark_manifest:
            content = read_json(path)
            walk(content, path)
            if is_benchmark_manifest and isinstance(content.get("query_spec_path"), str):
                target = local_reference(content["query_spec_path"], path)
                if target and isinstance(content.get("query_spec_sha256"), str):
                    result.setdefault(target, []).append({"path": path, "pointer": "/query_spec_path",
                        "mapping": "query_spec_path + query_spec_sha256",
                        "record": {"path": content["query_spec_path"], "sha256": content["query_spec_sha256"]}})
        # A saved report records hashes at its own source commit. It is not a
        # current-file manifest: source code can legitimately change afterwards.
    return result


def benchmark_product_metadata(record, declaration, parent, aliases):
    """Map the frozen benchmark contract without widening observation schemas."""
    row = declaration["record"]
    manifest = declaration["path"]
    # Image/document records carry their own source IDs. Importing every source
    # from a multi-frame fixture would falsely make a scan depend on the reserved
    # comparison frame or make the photography index depend on later scans.
    if parent.get("fixture_id") != "apollo11-photographs-v1":
        record["source_ids"].extend(declared_source_ids(parent, aliases))
    context = {key: parent[key] for key in ("schema_version", "snapshot_id", "source_id", "evidence_type",
               "raw_byte_policy", "uncertainty", "scope", "physical_uncertainty_s", "fixture_id",
               "pixel_coordinates", "shared_evidence_warning") if key in parent}
    record["native_metadata"].append({"path": manifest, "pointer": "/", "record": context})
    if parent.get("fixture_id") == "apollo11-photographs-v1":
        record["retrieved"] = row.get("retrieved_on")
        if row.get("media_type") == "image/jpeg":
            record["rights"] = {"terms": parent["rights"]["status"], "reference": parent["rights"]["terms_url"],
                                "credit": parent["rights"]["required_credit"], "scope": "retained NASA image bytes"}
            record["coordinate_frame"] = parent["pixel_coordinates"]["coordinate_frame"]
            record["units"] = [{"quantity": "image_position", "unit": "px"}]
            record["observation_time"] = None
            record["metadata_gaps"]["observation_time"] = row["acquisition"]["missing_reason"]
            record["native_metadata"].append({"path": manifest, "pointer": declaration["pointer"],
                "record": {key: row[key] for key in ("width_px", "height_px", "acquisition", "camera", "scan", "benchmark_role")},
                "is_based_on": [manifest, "benchmarks/fixtures/apollo11-photographs/v1/metadata/frame-index-rows.json"]})
        else:
            source = next(item for item in parent["sources"] if item["id"] == row["source_id"])
            record["rights"] = {"terms": source["rights"], "reference": source["url"], "scope": "retained NASA frame-index document"}
            record["metadata_gaps"]["coordinate_frame"] = "Source document; no image-plane or lunar coordinate frame assigned."
            record["metadata_gaps"]["observation_time"] = "Historical frame index, not a single exposure. Publication and source locators are retained in the manifest."
    elif parent.get("evidence_type") == "computed_reference_model" and "query_spec_path" in parent:
        query_path = local_reference(parent["query_spec_path"], manifest)
        query = read_json(query_path)
        # These units are the Q4/Q13/Q30 native observer-table conventions.
        # The request, returned header and missing physical uncertainty survive.
        if row.get("kind") in {"points", "eclipse_series"}:
            quantities = row.get("request_parameters", {}).get("QUANTITIES", "").split(",")
            units = {"4": [("azimuth", "deg"), ("elevation", "deg")],
                     "13": [("angular_diameter", "arcsec")], "30": [("TDB_minus_UTC", "s")]}
            record["units"] += [{"quantity": quantity, "unit": unit, "horizons_quantity": "Q" + key}
                                for key in quantities for quantity, unit in units.get(key, [])]
            record["coordinate_frame"] = row.get("metadata", {}).get("center_rotation")
            time = {"kind": "computed_reference_model", "scale": "UTC", "note": query["time_note"]}
            if row["kind"] == "points":
                time.update({"sampling": "discrete_epochs", "epochs": query["point_epochs"]})
            else:
                series = query["eclipse_series"]
                time.update({"start": series["start_utc"], "end": series["stop_utc"],
                             "end_inclusive": True, "sample_seconds": series["sample_seconds"]})
            record["observation_time"] = time
            record["native_metadata"].append({"path": query_path,
                "pointer": "/point_epochs" if row["kind"] == "points" else "/eclipse_series",
                "flags": {"decoder": "benchmarks/horizons.mjs",
                    "fields": ["solar_presence", "interfering_body_presence"],
                    "scope": "Native row visibility flags retained in raw bytes; not an instrument-quality assessment."},
                "is_based_on": [manifest, query_path, parent["acquired_by"]["path"]]})
    elif "tt_minus_tai_s" in parent and declaration["pointer"] == "/source":
        record["units"] = [{"quantity": "TAI_minus_UTC", "unit": "s"}]
        record["observation_time"] = {"kind": "time_convention_applicability", "scale": "UTC",
            "start": parent["scope"]["earliest_utc_inclusive"],
            "end": parent["scope"]["latest_utc_inclusive"], "end_inclusive": True,
            "note": "Applicability of the frozen conversion, not an instrument-observation interval."}
        record["metadata_gaps"]["coordinate_frame"] = "Not applicable to a civil-time convention."
        record["native_metadata"][-1]["is_based_on"] = [manifest]


def benchmark_document_metadata(record, path, content):
    """Keep case roles and historical result lineage separate from raw evidence."""
    if not isinstance(content, dict):
        return
    # A result that lists its input hashes is not itself a case declaration.
    if content.get("case_id") and not isinstance(content.get("sha256"), dict):
        record["native_metadata"].append({"path": path, "pointer": "/", "record": content,
                                          "is_based_on": [content["manifest"]] if "manifest" in content else []})
        criteria = content.get("criteria", [])
        record["units"] = [{"quantity": row["quantity"], "unit": row["unit"]}
                           for row in criteria] if isinstance(criteria, list) else []
        if content.get("case_id") == "B008":
            record["units"] = [{"quantity": "reprojection_residual", "unit": "px"},
                               {"quantity": "residual_per_projected_panel_diagonal", "unit": "1"}]
            record["coordinate_frame"] = "Native retained image pixels, origin at upper-left pixel centre, x right and y down."
            record["metadata_gaps"]["observation_time"] = "Exact frame exposure time unavailable; retrieval and run times are not observing epochs."
        if "tolerance_s" in content:
            record["units"].append({"quantity": "contact_time_residual", "unit": "s"})
        conventions = content.get("conventions", {})
        if "reference_frame" in conventions:
            record["coordinate_frame"] = "Reference: " + conventions["reference_frame"] + "; model: " + conventions["model_frame"]
        if "epochs" in content:
            record["observation_time"] = {"kind": "model_intercomparison", "scale": "UTC", "epochs": content["epochs"]}
        elif "interval_utc" in content:
            record["observation_time"] = {"kind": "model_intercomparison", "scale": "UTC",
                "start": content["interval_utc"][0], "end": content["interval_utc"][1], "end_inclusive": True}
    if content.get("suite_id") and isinstance(content.get("sha256"), dict):
        manifests = sorted(p for p in content["sha256"] if p.startswith("benchmarks/fixtures/") and p.endswith("/manifest.json"))
        record["native_metadata"].append({"path": path, "pointer": "/sha256", "is_based_on": manifests,
            "record": {"source_commit": content.get("commit"), "dirty": content.get("dirty"),
                       "generated_at_utc": content.get("generated_at_utc"), "input_hashes": content["sha256"],
                       "comparison_kind": content.get("comparison_kind"),
                       "hash_scope": "Historical executed-source hashes at source_commit, not assertions about today's source files."}})
    if content.get("image_id") and content.get("protocol_checkpoint") and isinstance(content.get("points"), list):
        record["units"] = [{"quantity": "manually_annotated_image_position", "unit": "px"}]
        record["coordinate_frame"] = "Native retained image pixels, origin at upper-left pixel centre, x right and y down."
        record["metadata_gaps"]["observation_time"] = "Annotation creation time is not the lunar exposure time; the latter remains unknown."
        record["native_metadata"].append({"path": path, "pointer": "/", "record": content,
            "is_based_on": ["benchmarks/fixtures/apollo11-photographs/v1/manifest.json", "benchmarks/cases/B008.json",
                            "benchmarks/fixtures/apollo11-photographs/v1/raw/AS11-40-5952.JPG"]})


def assumption_export(url_ids, catalogue):
    parser = Assumptions()
    parser.feed((ROOT / "docs/assumptions.html").read_text(encoding="utf-8"))
    document = metadata_document("assumptions", ["docs/assumptions.html", "data/body.json", "data/sources.tsv"])
    document["scope"] = "Structured index of the maintained prose. Section links provide context, not evidence that every linked test verifies every claim. Unmarked numerical prose is not automatically parsed into physical parameters."
    document["sections"] = []
    known_units = {"length": "m", "width": "m", "ribs": "1", "native": "kg/m3", "thickness": "m",
                   "packed": "kg/m3", "loose": "kg/m3", "walkDepth": "m", "scuffDepth": "m",
                   "closure": "1", "walkShear": "1", "scuffShear": "1", "walkAirborne": "1",
                   "scuffAirborne": "1", "walkRim": "1", "scuffRim": "1", "tile": "m", "divisions": "1"}
    for section in parser.sections:
        section["location"] = "docs/assumptions.html#" + section["id"]
        section["source_ids"] = source_ids_for(json.dumps(section["links"]), url_ids)
        for entry in section["entries"]:
            title_hash = hashlib.sha256(entry["title"].encode()).hexdigest()[:12]
            entry["id"] = section["id"] + ":" + title_hash
            entry["source_ids"] = source_ids_for(json.dumps(entry["links"]), url_ids)
            entry["repository_links"] = []
            for link in entry["links"]:
                if not urlsplit(link["href"]).scheme:
                    link["path"] = urljoin("docs/assumptions.html", link["href"])
                    entry["repository_links"].append(link["path"])
            for parameter in entry["parameters"]:
                try:
                    parameter["value"] = float(parameter["value"])
                except (TypeError, ValueError):
                    pass
                if parameter["unit"] is None:
                    parameter["unit"] = known_units.get((parameter["id"] or "").removeprefix("param-"))
                parameter["unit_status"] = "documented" if parameter["unit"] else "not_structurally_recorded; see display and entry text"
                parameter["uncertainty"] = None
                parameter["uncertainty_status"] = "No uncertainty is encoded in the HTML data element; use the entry's evidence and scope."
        document["sections"].append(section)
    aliases = {row["id"]: url_ids[normalize_url(row["url"])] for row in catalogue}
    body = read_json("data/body.json")
    document["body_parameters"] = []
    for key, value in body["parameters"].items():
        record = {"id": "body:" + key, **value, "source_id": aliases[value["source"]],
                  "provenance": {"path": "data/body.json", "pointer": "/parameters/" + key}}
        if "uncertainty" not in record:
            record["uncertainty"] = None
            record["uncertainty_status"] = "Not specified in the maintained body parameter record."
        else:
            record["uncertainty_status"] = "Quoted source uncertainty; confidence convention must be checked in the source."
        document["body_parameters"].append(record)
    document["body_constraints"] = body["constraints"]
    return document


def apollo_product_metadata(record, path, url_ids):
    """Keep the explicit native -> import/decoder -> scene product evidence chain."""
    site_manifest = "data/sites/apollo11/manifest.json"
    model_manifest = "data/models/eagle/manifest.json"
    equipment_manifest = "data/models/apollo11-equipment/manifest.json"
    if path == "data/models/apollo11-equipment/lrrr-v1-correspondence.json":
        # This is a historical software result, not a current equipment input.
        # Its old constructor/specification hashes apply at correspondence_commit;
        # attaching today's /models record would falsely give v1 live-v2 lineage.
        receipt = read_json(path)
        record["metadata_gaps"]["observation_time"] = "Historical software correspondence and archival reproduction; the recording date is not a lunar observation epoch."
        record["metadata_gaps"]["coordinate_frame"] = "The receipt retains geometry/layout fingerprints at its stated historical commits; it does not define a current scene coordinate product."
        record["native_metadata"].append({"path": path, "pointer": "/", "record": receipt,
            "is_based_on": [receipt["preserved_output"]["retained_result_path"]],
            "note": "Historical input_sha256 applies only at correspondence_commit. The photographic source and result commits, preserved output and superseded live-equality scope remain verbatim. No dependency on the current equipment manifest or revised live geometry is asserted."})
        return
    if path.startswith("data/sites/apollo11/"):
        manifest = read_json(site_manifest)
        record["source_ids"].extend(source_ids_for(manifest["source_url"], url_ids))
        record["coordinate_frame"] = manifest["normalized_product"]["frame"] if path.endswith("/site.json") else manifest["native_crs_wkt"]
        record["retrieved"] = manifest["retrieved_at_utc"]
        record["rights"] = {"terms": manifest["rights_note"], "reference": manifest["rights_url"], "scope": "retained PDS mapping and attributed derivative"}
        record["units"] = [{"quantity": "horizontal_position", "unit": "m"}]
        record["metadata_gaps"]["observation_time"] = "Composite EVA reconstruction; no single observing instant. Native GET strings remain in site.json and the archived records."
        basis = [site_manifest]
        if path.endswith("/site.json"):
            basis += ["data/sites/apollo11/raw/APOLLO_11.ZIP", manifest["transform"]["code"]]
        record["native_metadata"].append({"path": site_manifest, "pointer": "/registration-lineage", "is_based_on": [p for p in basis if p != path],
            "note": "Single-LM translation preserves mapped offsets; absolute alignment and positional covariance are unvalidated."})
    if path.startswith("data/models/eagle/") or path == "explorer/assets/eagle-landed.glb":
        manifest = read_json(model_manifest)
        source = manifest["source"]
        record["source_ids"].extend(source_ids_for(source["url"], url_ids))
        record["coordinate_frame"] = manifest["transformation"]["coordinate_frame"]
        record["retrieved"] = source["retrieved_utc"]
        record["rights"] = {"terms": source["rights"], "reference": source["rights_reference"], "scope": "NASA model and attributed browser derivative"}
        record["metadata_gaps"]["observation_time"] = "Nominal visualization model, not an instrument observation or surveyed Eagle pose."
        basis = [model_manifest]
        if path == manifest["derivative"]["path"]:
            basis += [manifest["native"]["path"], manifest["transformation"]["code"]]
            record["native_metadata"].append({"path": model_manifest, "pointer": "/transformation", "record": manifest["transformation"]})
        record["native_metadata"].append({"path": model_manifest, "pointer": "/model-lineage", "is_based_on": [p for p in basis if p != path]})
    if path.startswith("data/models/apollo11-equipment/") or path == "explorer/equipment.mjs":
        manifest = read_json(equipment_manifest)
        for source in manifest["sources"]:
            record["source_ids"].extend(source_ids_for(source["url"], url_ids))
        record["coordinate_frame"] = manifest["coordinate_convention"]
        record["units"] = [{"quantity": key, "unit": unit} for key, unit in manifest["units"].items()]
        record["metadata_gaps"]["observation_time"] = "Mixed mission design, published photogrammetry and explicitly illustrative geometry; no single observing instant or current condition measurement."
        record["native_metadata"].append({"path": equipment_manifest, "pointer": "/models",
            "is_based_on": [p for p in [equipment_manifest, "data/sites/apollo11/site.json", "data/missions/artifacts.json"] if p != path],
            "record": manifest["models"],
            "note": "Source-constrained procedural geometry; per-parameter evidence classes and unknown uncertainties are retained. The renderer is not an independent photogrammetric validation."})
    if path == "data/missions/artifacts.json":
        record["native_metadata"].append({"path": path, "pointer": "/mapped-positions", "is_based_on": ["data/sites/apollo11/site.json", site_manifest],
            "note": "PSEP, LRRR, TV camera and flag positions inherit the mapped LM translation; deployment intervals remain independently unresolved within the EVA. Later historical presence, pose and operation are separate properties."})


def inventory_export(paths, url_ids, catalogue, assets):
    aliases = {row["id"]: url_ids[normalize_url(row["url"])] for row in catalogue}
    asset_map = {row["path"]: row for row in assets}
    observations = read_json("data/environment/observations.json")
    terrain = read_json("data/terrain/grids.json")
    terrain_records = {"data/terrain/" + row["file"]: row for row in terrain["grids"].values()}
    terrain_records["data/terrain/" + terrain["label"]["file"]] = terrain["label"]
    linked_records = manifest_records(paths)
    knowledge = read_json("knowledge/manifest.json") if "knowledge/manifest.json" in paths else None
    knowledge_sources = set()
    if knowledge:
        for path in sorted(paths):
            if path.startswith("data/knowledge/") and path.endswith(".json"):
                knowledge_sources.update(declared_source_ids(read_json(path), aliases))
    selected = [p for p in paths if (p.startswith("data/") and not p.startswith("data/metadata/")) or p in asset_map or p == "explorer/equipment.mjs" or
                p.startswith(("benchmarks/fixtures/", "benchmarks/cases/", "benchmarks/results/", "knowledge/", "evals/")) or
                p in {"benchmarks/references.json", "llms.txt", "sitemap.xml"}]
    document = metadata_document("inventory", selected)
    document["scope"] = "Bundled scientific inputs, generated data and knowledge resources, retrieval evaluation fixtures, benchmark references/cases/results, visual assets, vendor modules and historical dossiers. Computed references, curated claims and historical result hashes are distinguished from instrument observations. Native metadata are retained, and unavailable metadata are explicit."
    document["records"] = []
    for path in selected:
        source = ROOT / path
        record = {"id": path, "path": path, "sha256": digest(source), "size_bytes": source.stat().st_size,
                  "media_type": media_type(path),
                  "source_ids": [], "native_metadata": [], "units": [], "coordinate_frame": None,
                  "observation_time": None, "retrieved": None, "rights": None, "metadata_gaps": {}}
        if source.suffix in TEXT_SUFFIXES:
            record["source_ids"] = sorted({identifier for _, line in reference_lines(path) for identifier in source_ids_for(line, url_ids)})
        if path in asset_map:
            row = asset_map[path]
            record["native_metadata"].append({"path": "data/asset-provenance.tsv", "key": path, "record": row})
            record["rights"] = {"terms": row["rights"], "reference": row["rights_reference"], "scope": "this bundled derivative"}
            record["source_ids"] += source_ids_for(row["source"], url_ids)
        if path == "globe/moon-globe.jpg":
            record["coordinate_frame"] = "Lunar equirectangular, west edge 180° W, north up, longitude increasing east"
            record["units"] = [{"quantity": "east and north slopes", "unit": "m/m", "decoding": "(G or B - 128) / 256, lossy display texture"}]
            record["native_metadata"].append({"path": "tools/make-moon-globe.cjs",
                "record": {"code": "tools/make-moon-globe.cjs", "sha256": digest(ROOT / "tools/make-moon-globe.cjs")}})
        if path == "globe/names.json":
            record["coordinate_frame"] = "IAU/USGS Moon, LOLA 2011 control, planetocentric latitude and east longitude"
            record["units"] = [{"quantity": "latitude, longitude and display angle", "unit": "degree"}]
        if path in terrain_records:
            row = terrain_records[path]
            record["native_metadata"].append({"path": "data/terrain/grids.json", "key": source.name, "record": row})
            record["source_ids"] += source_ids_for(row["url"], url_ids)
            if row.get("source"):
                record["source_ids"].append(aliases[row["source"]])
            record["units"] = [{"quantity": "encoded_height", "unit": "m", "metres_per_dn": row["metres_per_dn"]}] if "metres_per_dn" in row else []
            record["coordinate_frame"] = row.get("frame", row.get("datum"))
        if path.startswith("data/environment/") and source.name in observations:
            row = observations[source.name]
            record["native_metadata"].append({"path": "data/environment/observations.json", "key": source.name, "record": row})
            record["source_ids"].extend([aliases[row["source_id"]], *source_ids_for(row["url"], url_ids)])
            record["retrieved"] = row.get("retrieved")
        for declaration in linked_records.get(path, []):
            # The older terrain register is already represented above.
            if declaration["path"] == "data/terrain/grids.json":
                continue
            row = declaration["record"]
            record["native_metadata"].append(declaration)
            record["source_ids"].extend(source_ids_for(json.dumps(row), url_ids))
            record["source_ids"].extend(declared_source_ids(row, aliases))
            record["retrieved"] = row.get("retrieved") or row.get("retrieved_at") or row.get("retrieved_at_utc") or row.get("retrieved_date") or record["retrieved"]
            if isinstance(row.get("units"), dict):
                record["units"] += [{"quantity": key, "unit": unit} for key, unit in row["units"].items()]
            record["coordinate_frame"] = row.get("frame", row.get("site", {}).get("frame", record["coordinate_frame"]))
            if row.get("coverage_start") and row.get("coverage_end"):
                record["observation_time"] = {"start": row["coverage_start"], "end": row["coverage_end"],
                    "scale": row.get("time_scale"), "end_inclusive": None,
                    "boundary_note": "See the native manifest for sample versus query interval semantics."}
            if isinstance(row.get("coverage"), dict):
                coverage = row["coverage"]
                record["observation_time"] = {**coverage,
                    "scale": "UTC" if all(str(coverage.get(key, "")).endswith("Z") for key in ("start", "end")) else None}
            parent = read_json(declaration["path"])
            if declaration["path"].startswith("benchmarks/fixtures/"):
                benchmark_product_metadata(record, declaration, parent, aliases)
            if isinstance(parent, dict) and isinstance(parent.get("series"), list):
                selected_series = [series for series in parent["series"] if series.get("input_id") == row.get("id")]
                record["units"] += [{"quantity": series["quantity"], "unit": series["unit"]} for series in selected_series]
                frames = sorted({series["frame"] for series in selected_series if series.get("frame")})
                if frames:
                    record["coordinate_frame"] = "; ".join(frames)
            if row.get("rights_note") and row.get("rights_url"):
                record["rights"] = {"terms": row["rights_note"], "reference": row["rights_url"], "scope": "native manifest declaration"}
        if source.suffix == ".json":
            content = read_json(path)
            record["source_ids"].extend(declared_source_ids(content, aliases))
            if path.startswith("benchmarks/"):
                benchmark_document_metadata(record, path, content)
            if isinstance(content, dict) and isinstance(content.get("transform"), dict):
                record["native_metadata"].append({"path": path, "pointer": "/transform", "record": content["transform"]})
            if isinstance(content, dict) and isinstance(content.get("series"), list):
                record["retrieved"] = content.get("retrieved_at") or record["retrieved"]
                series_metadata = [{key: value for key, value in series.items() if key != "samples"} for series in content["series"]]
                record["native_metadata"].append({"path": path, "pointer": "/series", "record": series_metadata})
                record["units"] = [{"quantity": series["quantity"], "unit": series["unit"]} for series in content["series"]]
                frames = sorted({series["frame"] for series in content["series"] if series.get("frame")})
                record["coordinate_frame"] = "; ".join(frames) or None
                coverage = content.get("coverage")
                if coverage:
                    record["observation_time"] = {**coverage, "scale": "UTC" if all(str(coverage.get(key, "")).endswith("Z") for key in ("start", "end")) else None}
                else:
                    times = [sample["time"] for series in content["series"] for sample in series.get("samples", [])]
                    if times:
                        record["observation_time"] = {"start": min(times), "end": max(times), "end_inclusive": True,
                            "scale": "UTC" if all(time.endswith("Z") for time in times) else None}
            if path == "data/body.json":
                record["native_metadata"].append({"path": path, "pointer": "/parameters", "record": content["parameters"]})
                record["units"] = [{"quantity": name, "unit": parameter["unit"]} for name, parameter in content["parameters"].items()]
            if isinstance(content, dict) and "HAPI" in content:
                record["units"] = [{"quantity": p["name"], "unit": p.get("units"), "fill": p.get("fill"),
                                    "description": p.get("description"), "shape": p.get("size", [])}
                                   for p in content["parameters"]]
                record["native_metadata"].append({"path": path, "pointer": "/parameters", "record": content["parameters"]})
                times = [row[0] for row in content["data"]]
                record["observation_time"] = {"start": min(times), "end": max(times), "scale": "UTC", "end_inclusive": True} if times else None
                if any("GSE" in str(p) for p in content["parameters"]):
                    record["coordinate_frame"] = "GSE, as labelled in native parameters"
            if path == "data/environment/solar-system.json":
                record["units"] = [{"quantity": "position", "unit": "km"}, {"quantity": "velocity", "unit": "km/s"}]
                record["coordinate_frame"] = content["axes"] + "; origin: " + content["origin"]
                record["observation_time"] = {"start": content["epoch_tdb"], "end": content["epoch_tdb"], "scale": "TDB", "end_inclusive": True, "kind": "computed_ephemeris"}
                record["native_metadata"].append({"path": path, "pointer": "/states", "note": "Exact original queries and ephemeris solution in each state."})
        if source.suffix == ".csv":
            with source.open(encoding="utf-8", newline="") as handle:
                header = next(csv.reader(handle))
            record["native_metadata"].append({"path": path, "record": {"column_names": header}})
            for column in header:
                match = re.search(r"\(([^()]+)\)$", column)
                if match:
                    record["units"].append({"quantity": column[:match.start()].strip(), "unit": match.group(1), "status": "verbatim column label"})
        apollo_product_metadata(record, path, url_ids)
        if knowledge and (path.startswith("knowledge/") or path in {"llms.txt", "sitemap.xml"}):
            record["source_ids"].extend(knowledge_sources)
            record["native_metadata"].append({
                "path": "knowledge/manifest.json", "pointer": "/inputs",
                "record": {"snapshot_id": knowledge["snapshot_id"],
                           "reviewed_against": knowledge["reviewed_against"],
                           "input_hashes": knowledge["inputs"],
                           "meaning": "Reviewed source baseline and actual producer/input bytes; no claim that the review baseline contains these generated files."},
                "is_based_on": [item["path"] for item in knowledge["inputs"]],
            })
            record["metadata_gaps"]["observation_time"] = "Generated evidence access, not an instrument observation. Individual claims retain applicability intervals and their meaning."
            record["rights"] = {"reference": "docs/reuse.html", "scope": "generated knowledge representation",
                                "terms": "Existing component terms apply; no general downstream licence is inferred."}
        record["source_ids"] = sorted(set(record["source_ids"]))
        for key in ("coordinate_frame", "observation_time", "retrieved", "rights"):
            if record[key] is None and key not in record["metadata_gaps"]:
                record["metadata_gaps"][key] = "Not structurally recorded at this inventory level; consult the native label/provenance if applicable. Not inferred."
        if not record["units"]:
            record["metadata_gaps"]["units"] = "No uniform unit is assigned to this file; inspect its structured records or native labels where applicable."
        if not record["source_ids"]:
            record["metadata_gaps"]["source_ids"] = "No external source is directly indexed for this file. It may be project-generated metadata; follow its implementation and provenance links."
        document["records"].append(record)
    return document


def citation(project):
    person = project["maintainer"]
    lines = ["# Generated by tools/build_metadata.py from data/metadata/project.json.",
             "cff-version: 1.2.0", 'message: "Cite Moon Twin with the Git commit used. Cite the instrument products and catalogues behind each result from the assumptions and source registers."',
             "type: software", "title: Moon Twin", "authors:",
             "  - family-names: " + json.dumps(person["family_name"]),
             "    given-names: " + json.dumps(person["given_name"]),
             "    orcid: " + json.dumps(person["orcid"]),
             "    email: " + json.dumps(person["email"]),
             "    affiliation: " + json.dumps(person["affiliation"]),
             "repository-code: " + json.dumps(project["repository"]), "url: " + json.dumps(project["website"]),
             'abstract: "An explorable simulation of Tranquility Base with lunar terrain, time-dependent sky geometry, regolith and environmental models. Source products, model assumptions, limitations and regression checks accompany the simulation."',
             "keywords:", "  - Moon", "  - Apollo 11", "  - lunar regolith", "  - lunar topography", "  - lunar exosphere", "  - ephemerides", "  - scientific visualization",
             'license-url: "https://uwarring82.github.io/moon-twin/docs/reuse.html"']
    if project["citation"]["version"] is not None:
        lines.append("version: " + json.dumps(project["citation"]["version"]))
    if project["citation"]["doi"] is not None:
        lines.append("doi: " + json.dumps(project["citation"]["doi"]))
    return ("\n".join(lines) + "\n").encode()


def crate_export(paths, generated, sources, inventory, project):
    maintainer = project["maintainer"]
    person_id = maintainer["orcid"]
    all_files = sorted((set(paths) | set(generated)) - {"ro-crate-metadata.json"})
    root = {"@id": "./", "@type": "Dataset", "name": "Moon Twin",
            "description": "A Tranquility Base prototype with measured lunar inputs, time-dependent geometry, illustrative surface physics and explicitly scoped evidence. Generated metadata preserve source links and expose missing metadata; they do not establish calibration or a general downstream licence.",
            "datePublished": "2026-12-11", "identifier": project["repository"], "url": project["repository"],
            "creator": {"@id": person_id}, "contributor": {"@id": "#contributors"},
            "inLanguage": "en", "license": {"@id": "docs/reuse.html"},
            "keywords": ["Moon", "Apollo 11", "lunar regolith", "lunar exosphere", "lunar topography", "ephemerides"],
            "hasPart": [{"@id": p} for p in all_files],
            "citation": [{"@id": record["url"]} for record in sources["records"]]}
    graph = [{"@id": "ro-crate-metadata.json", "@type": "CreativeWork", "conformsTo": {"@id": "https://w3id.org/ro/crate/1.1"}, "about": {"@id": "./"}}, root,
             {"@id": person_id, "@type": "Person", "givenName": maintainer["given_name"], "familyName": maintainer["family_name"],
              "name": maintainer["given_name"] + " " + maintainer["family_name"], "email": maintainer["email"],
              "affiliation": {"@id": "#freiburg"}, "subjectOf": [{"@id": url} for url in maintainer["identity_evidence"] if url != person_id]},
             {"@id": "#freiburg", "@type": "Organization", "name": maintainer["affiliation"]},
             {"@id": "#contributors", "@type": "Organization", "name": "Moon Twin contributors"}]
    inputs = {record["path"]: record for record in inventory["records"]}
    checksums = set()
    for path in all_files:
        content = generated.get(path)
        if content is None:
            content = (ROOT / path).read_bytes()
        checksum = hashlib.sha256(content).hexdigest()
        checksums.add(checksum)
        entity = {"@id": path, "@type": "File", "name": path,
                  "encodingFormat": media_type(path),
                  "contentSize": str(len(content)),
                  "http://spdx.org/rdf/terms#checksum": {"@id": "#sha256-" + checksum}}
        if path.endswith((".py", ".js", ".mjs")):
            entity["@type"] = ["File", "SoftwareSourceCode"]
        if path == "surface.html":
            entity["@type"] = ["File", "SoftwareApplication"]
            entity["codeRepository"] = project["repository"]
        if path == "docs/reuse.html":
            entity["@type"] = ["File", "CreativeWork"]
        if path in inputs:
            record = inputs[path]
            lookup = {source["id"]: source["url"] for source in sources["records"]}
            entity["isBasedOn"] = [{"@id": lookup[s]} for s in record["source_ids"]]
            for native in record["native_metadata"]:
                entity["isBasedOn"].extend({"@id": basis} for basis in native.get("is_based_on", []))
                transformation = native.get("record")
                if isinstance(transformation, dict) and "code" in transformation and "sha256" in transformation:
                    entity["isBasedOn"].append({"@id": transformation["code"]})
            entity["isBasedOn"] = [{"@id": basis} for basis in sorted({item["@id"] for item in entity["isBasedOn"]})]
            if path.startswith(("benchmarks/fixtures/", "benchmarks/cases/", "benchmarks/results/")) and path.endswith((".json", ".history")):
                entity["@type"] = ["File", "Dataset"]
            if record["rights"]:
                entity["usageInfo"] = record["rights"]["terms"]
                entity["license"] = {"@id": record["rights"]["reference"]}
        graph.append(entity)
    for checksum in sorted(checksums):
        graph.append({"@id": "#sha256-" + checksum, "@type": "http://spdx.org/rdf/terms#Checksum",
                      "http://spdx.org/rdf/terms#algorithm": {"@id": "http://spdx.org/rdf/terms#checksumAlgorithm_sha256"},
                      "http://spdx.org/rdf/terms#checksumValue": checksum})
    graph.extend([
        {"@id": "http://spdx.org/rdf/terms#checksumAlgorithm_sha256", "@type": "DefinedTerm", "name": "SHA-256"},
        {"@id": "https://w3id.org/ro/crate/1.1", "@type": "CreativeWork", "name": "RO-Crate 1.1 specification"}])
    existing_ids = {row["@id"] for row in graph}
    for source in sources["records"]:
        if source["url"] in existing_ids:
            continue
        entity = {"@id": source["url"], "@type": "CreativeWork", "name": source["title"] or source["url"],
                  "identifier": source["doi"] or source["url"],
                  "description": "Registered source link; see data/metadata/sources.json for its evidence status, occurrence context and unresolved metadata."}
        graph.append(entity)
        existing_ids.add(source["url"])
    return {"@context": "https://w3id.org/ro/crate/1.1/context", "@graph": graph}


def build():
    paths = files()
    catalogue = read_tsv("data/sources.tsv")
    assets = read_tsv("data/asset-provenance.tsv")
    sources, url_ids = source_export(paths, catalogue, assets)
    assumptions = assumption_export(url_ids, catalogue)
    inventory = inventory_export(paths, url_ids, catalogue, assets)
    project = read_json("data/metadata/project.json")
    generated = {"data/metadata/sources.json": encoded(sources),
                 "data/metadata/assumptions.json": encoded(assumptions),
                 "data/metadata/inventory.json": encoded(inventory), "CITATION.cff": citation(project)}
    generated["ro-crate-metadata.json"] = encoded(crate_export(paths, generated, sources, inventory, project))
    return generated


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="fail if generated records differ; never access the network")
    args = parser.parse_args()
    stale = []
    for path, content in build().items():
        target = ROOT / path
        if args.check:
            if not target.is_file() or target.read_bytes() != content:
                stale.append(path)
        else:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(content)
    if stale:
        raise SystemExit("Generated metadata is stale; run python3 -B tools/build_metadata.py: " + ", ".join(stale))
    print("Verified deterministic metadata." if args.check else "Generated source, assumption, input, citation and RO-Crate metadata.")


if __name__ == "__main__":
    main()
