"""Build a small, reviewed evidence graph and readable resources offline.

Authoritative records -> curated claims -> knowledge exports -> FAIR metadata.
Never read generated metadata as scientific input or infer support from a URL.
"""

import argparse
import copy
import csv
from datetime import datetime
import hashlib
import html
from html.parser import HTMLParser
import json
from pathlib import Path, PurePosixPath
import re
from urllib.parse import quote, urlsplit

from check_fair import validate_schema

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://uwarring82.github.io/moon-twin/"
REPOSITORY = "https://github.com/uwarring82/moon-twin"
CLAIMS = "data/knowledge/apollo11.json"  # Existing regression fixture.
CLAIM_DIR = "data/knowledge"
SCHEMA = "schemas/knowledge-claim.schema.json"
CONTEXT = "data/knowledge/context.jsonld"
PRODUCERS = ("tools/build_knowledge.py", "tools/check_fair.py",
             "tools/build_metadata.py", "tools/query_knowledge.py")
COVERAGE = (
    "This reviewed lunar-site collection is a resource-retrieval prototype. "
    "No match means no matching indexed claim, not that a proposition is false. "
    "The index is not live telemetry, an independently validated answer system, "
    "or a complete account of the Moon."
)
VOID_TAGS = {"area", "base", "br", "col", "embed", "hr", "img", "input",
             "link", "meta", "param", "source", "track", "wbr"}


def encoded(value):
    return (json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + "\n").encode("utf-8")


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def repository_file(path, root=ROOT):
    if not isinstance(path, str) or "\\" in path:
        raise ValueError("Invalid repository path")
    parts = PurePosixPath(path)
    if parts.is_absolute() or ".." in parts.parts or urlsplit(path).scheme:
        raise ValueError("Evidence must be a relative repository file: " + path)
    target = (root / path).resolve()
    if not target.is_relative_to(root.resolve()) or not target.is_file():
        raise ValueError("Missing or escaping repository file: " + path)
    return target


def pointer_value(document, pointer):
    if pointer == "":
        return document
    if not pointer.startswith("/"):
        raise ValueError("JSON pointer must begin with /")
    value = document
    for token in pointer[1:].split("/"):
        if re.search(r"~(?![01])", token):
            raise ValueError("Invalid JSON pointer escape")
        key = token.replace("~1", "/").replace("~0", "~")
        try:
            if isinstance(value, list):
                if not re.fullmatch(r"0|[1-9][0-9]*", key):
                    raise ValueError("Invalid JSON array index")
                value = value[int(key)]
            elif isinstance(value, dict):
                value = value[key]
            else:
                raise ValueError("JSON pointer passes through a scalar")
        except (KeyError, IndexError) as error:
            raise ValueError("Unresolved JSON pointer: " + pointer) from error
    return value


def normalized(text):
    return " ".join(text.split())


class AnchorText(HTMLParser):
    def __init__(self, anchor):
        super().__init__(convert_charrefs=True)
        self.anchor = anchor
        self.depth = 0
        self.matches = 0
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if dict(attrs).get("id") == self.anchor:
            self.matches += 1
            if self.depth:
                raise ValueError("Nested duplicate HTML anchor: " + self.anchor)
            self.depth = 1
        elif self.depth and tag not in VOID_TAGS:
            self.depth += 1

    def handle_endtag(self, tag):
        if self.depth and tag not in VOID_TAGS:
            self.depth -= 1

    def handle_data(self, text):
        if self.depth:
            self.parts.append(text)


def evidence_text(evidence, root=ROOT):
    name = evidence["path"]
    generated = (name.startswith("knowledge/") or
                 name.startswith("data/metadata/") and name != "data/metadata/project.json" or
                 name.startswith(CLAIM_DIR + "/") or
                 name in {"llms.txt", "sitemap.xml", "ro-crate-metadata.json", "CITATION.cff", CLAIMS})
    if generated:
        raise ValueError("Generated or self-referential evidence would create a provenance cycle: " + name)
    path = repository_file(evidence["path"], root)
    if digest(path) != evidence["sha256"]:
        raise ValueError("Evidence changed; review its claim before updating the hash: " + evidence["path"])
    text = path.read_text(encoding="utf-8")
    kind, locator = evidence["kind"], evidence["locator"]
    if kind == "json-pointer":
        value = pointer_value(json.loads(text), locator)
        return value if isinstance(value, str) else json.dumps(value, ensure_ascii=False, sort_keys=True)
    if kind == "html-anchor":
        parser = AnchorText(locator)
        parser.feed(text)
        if parser.matches != 1:
            raise ValueError("Missing or duplicate HTML anchor: " + evidence["path"] + "#" + locator)
        return normalized(" ".join(parser.parts))
    if kind == "text" and locator == "":
        return text
    raise ValueError("Unsupported evidence locator")


def timestamp(value):
    if not isinstance(value, str) or not re.fullmatch(
            r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})", value):
        raise ValueError("Use a timezone-aware RFC3339 timestamp")
    result = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if result.utcoffset() is None:
        raise ValueError("A timestamp needs a timezone")
    return result


def load_catalogue(root=ROOT):
    with repository_file("data/sources.tsv", root).open(encoding="utf-8", newline="") as stream:
        rows = list(csv.DictReader(stream, delimiter="\t"))
    catalogue = {row["id"]: row for row in rows}
    if len(catalogue) != len(rows):
        raise ValueError("Duplicate maintained source ID")
    for row in rows:
        url = urlsplit(row["url"])
        if url.scheme not in {"http", "https"} or not url.netloc:
            raise ValueError("Source must have a public HTTP(S) URL: " + row["id"])
    return catalogue


def excerpt_details(evidence, root=ROOT):
    if not re.fullmatch(r"data/sites/[^/]+/evidence/[^/]+\.json", evidence["path"]):
        return None
    if evidence["kind"] != "json-pointer" or not re.fullmatch(r"/excerpts/(0|[1-9][0-9]*)/quote", evidence["locator"]):
        raise ValueError("Evidence excerpt must point to /excerpts/<n>/quote")
    record = json.loads(repository_file(evidence["path"], root).read_text(encoding="utf-8"))
    excerpt = pointer_value(record, evidence["locator"].rsplit("/", 1)[0])
    return record, excerpt


def load_documents(root=ROOT):
    documents = {}
    identifiers = set()
    for path in sorted((root / CLAIM_DIR).glob("*.json")):
        document = json.loads(path.read_text(encoding="utf-8"))
        validate(document, root, site=path.stem)
        for item in document["entities"] + document["claims"]:
            if item["id"] in identifiers:
                raise ValueError("Duplicate entity or claim identifier across documents: " + item["id"])
            identifiers.add(item["id"])
        documents[path.stem] = document
    if not documents:
        raise ValueError("No reviewed claim documents")
    return documents


def validate(document, root=ROOT, site=None):
    schema = json.loads(repository_file(SCHEMA, root).read_text(encoding="utf-8"))
    validate_schema(document, schema)
    catalogue = load_catalogue(root)
    entities = {entity["id"]: entity for entity in document["entities"]}
    claims = {claim["id"]: claim for claim in document["claims"]}
    if len(entities) != len(document["entities"]) or len(claims) != len(document["claims"]):
        raise ValueError("Duplicate entity or claim identifier")
    for claim in document["claims"]:
        if claim["entity_id"] not in entities:
            raise ValueError("Unknown claim entity: " + claim["id"])
        if set(claim["related_claims"]) - claims.keys():
            raise ValueError("Unresolved related claim: " + claim["id"])
        scope = claim["applicability"]
        if site is not None and scope["site"] != site:
            raise ValueError("Claim site mismatch: " + claim["id"])
        if not claim["evidence"]:
            raise ValueError("Claim must have evidence: " + claim["id"])
        start = timestamp(scope["valid_from"]) if scope["valid_from"] is not None else None
        end = timestamp(scope["valid_until"]) if scope["valid_until"] is not None else None
        if start is not None and end is not None and start >= end:
            raise ValueError("Claim interval must be nonempty and start-inclusive/end-exclusive")
        if scope["time_basis"] in {"model-capability", "unspecified"} and (start is not None or end is not None):
            raise ValueError("Capability/unspecified claims cannot assert a physical validity interval")
        if len(set(scope["modes"])) != len(scope["modes"]):
            raise ValueError("Duplicate observing mode")
        for evidence in claim["evidence"]:
            if set(evidence["source_ids"]) - catalogue.keys():
                raise ValueError("Unresolved source ID in " + claim["id"])
            selected = evidence_text(evidence, root)
            details = excerpt_details(evidence, root)
            if details:
                record, excerpt_row = details
                if record["source_id"] not in evidence["source_ids"]:
                    raise ValueError("Evidence source_id is not among source_ids: " + claim["id"])
                if catalogue[record["source_id"]]["url"] != record["url"]:
                    raise ValueError("Evidence/source URL mismatch: " + claim["id"])
                if not record["citation"] or not excerpt_row["locator"]:
                    raise ValueError("Evidence citation and excerpt locator are required")
            excerpt = evidence["excerpt"]
            if evidence["kind"] == "html-anchor":
                excerpt, selected = normalized(excerpt), normalized(selected)
            if not excerpt.strip() or excerpt not in selected:
                raise ValueError("Excerpt is not present at the pinned locator: " + claim["id"] + " / " + evidence["path"])
    if set(entities) != {claim["entity_id"] for claim in document["claims"]}:
        raise ValueError("Each published entity must have a reviewed claim")
    return catalogue


def source_url(path, reviewed_against):
    return REPOSITORY + "/blob/" + reviewed_against + "/" + quote(path, safe="/")


def enrich(document, catalogue, root=ROOT):
    entities = {entity["id"]: entity for entity in document["entities"]}
    result = []
    for original in sorted(document["claims"], key=lambda item: item["id"]):
        claim = copy.deepcopy(original)
        entity = entities[claim["entity_id"]]
        claim["entity_name"], claim["aliases"] = entity["name"], list(entity["aliases"])
        claim["reviewed_against"] = document["reviewed_against"]
        claim["document_scope"] = document["scope"]
        claim["url"] = BASE + "knowledge/entities/" + entity["id"] + ".html#" + claim["id"]
        for evidence in claim["evidence"]:
            details = excerpt_details(evidence, root)
            if details:
                record, excerpt_row = details
                evidence["citation"] = record["citation"]
                evidence["excerpt_locator"] = excerpt_row["locator"]
            evidence["url"] = source_url(evidence["path"], document["reviewed_against"])
            evidence["source_urls"] = [
                {"id": identifier, "url": catalogue[identifier]["url"], "title": catalogue[identifier]["product"]}
                for identifier in evidence["source_ids"]
            ]
        result.append(claim)
    return result


def graph_export(document, claims, catalogue, context, snapshot):
    graph = [{
        "@id": BASE + "knowledge/manifest.json", "@type": "Dataset",
        "name": "Moon Twin knowledge access v0.1",
        "description": document["scope"], "knowledgeSnapshot": snapshot,
        "reviewedAgainst": document["reviewed_against"],
        "hasClaim": [claim["url"] for claim in claims],
    }]
    used_sources, used_files = set(), {}
    for entity in sorted(document["entities"], key=lambda item: item["id"]):
        graph.append({
            "@id": BASE + "knowledge/entities/" + entity["id"] + ".html",
            "@type": "LunarEntity", "name": entity["name"],
            "description": entity["description"], "alternateName": entity["aliases"],
        })
    for claim in claims:
        scope = claim["applicability"]
        node = {
            "@id": claim["url"], "@type": "Claim", "name": claim["title"],
            "statement": claim["statement"],
            "about": BASE + "knowledge/entities/" + claim["entity_id"] + ".html",
            "evidenceType": claim["evidence_type"], "assessment": claim["assessment"],
            "scope": claim["url"] + "-scope", "limitations": claim["limitations"],
            "uncertaintyStatus": claim["uncertainty"]["status"],
            "uncertaintyNote": claim["uncertainty"]["note"],
            "relatedClaim": [next(row["url"] for row in claims if row["id"] == related)
                             for related in claim["related_claims"]],
            "keywords": claim["keywords"], "knowledgeSnapshot": snapshot,
            "reviewedAgainst": claim["reviewed_against"],
        }
        graph.append(node)
        graph.append({
            "@id": claim["url"] + "-scope", "@type": "Applicability",
            "site": scope["site"], "validFrom": scope["valid_from"], "validUntil": scope["valid_until"],
            "timeBasis": scope["time_basis"], "mode": scope["modes"], "note": scope["note"],
            "boundsMeaning": "Specified intervals are start-inclusive/end-exclusive. Null bounds are not evidence of an observed state at every time; interpret timeBasis and note.",
        })
        for number, evidence in enumerate(claim["evidence"], 1):
            identifier = claim["url"] + "-evidence-" + str(number)
            relation = {"supports": "supportingEvidence", "qualifies": "qualifyingEvidence",
                        "documents-implementation": "implementationEvidence"}[evidence["relation"]]
            node.setdefault(relation, []).append(identifier)
            graph.append({
                "@id": identifier, "@type": "EvidenceRecord",
                "record": BASE + evidence["path"], "versionUrl": evidence["url"],
                "locatorKind": evidence["kind"], "locator": evidence["locator"],
                "sha256": evidence["sha256"], "excerpt": evidence["excerpt"],
                "cites": [row["url"] for row in evidence["source_urls"]],
                "sourceIdentifier": evidence["source_ids"],
            })
            used_sources.update(evidence["source_ids"])
            used_files[evidence["path"]] = evidence
    for path, evidence in sorted(used_files.items()):
        graph.append({"@id": BASE + path, "@type": "CreativeWork",
                      "name": path, "sha256": evidence["sha256"], "versionUrl": evidence["url"]})
    by_url = {}
    for identifier in sorted(used_sources):
        row = catalogue[identifier]
        node = by_url.setdefault(row["url"], {
            "@id": row["url"], "@type": "CreativeWork", "name": row["product"],
            "sourceIdentifier": [], "note": "Catalogued source; support is qualified by each evidence record. Upstream readability and rights are not inferred.",
        })
        node["sourceIdentifier"].append(identifier)
    graph.extend(by_url[url] for url in sorted(by_url))
    if len({node["@id"] for node in graph}) != len(graph):
        raise ValueError("Duplicate graph identifier")
    return {"@context": context["@context"], "@graph": graph}


def page(title, content, depth=1, markdown=None):
    prefix = "../" * depth
    alternate = f'<link rel="alternate" type="text/markdown" href="{html.escape(markdown, quote=True)}">' if markdown else ""
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)} · Moon Twin</title><link rel="icon" href="data:,">
<link rel="stylesheet" href="{prefix}site.css">
<link rel="describedby" href="{prefix}llms.txt">{alternate}
<style>.knowledge code,.knowledge a,.knowledge blockquote{{overflow-wrap:anywhere}}.knowledge blockquote{{margin:1rem 0;padding-left:1rem;border-left:2px solid currentColor}}.knowledge section{{margin:2rem 0}}.knowledge dd{{margin-bottom:.8rem}}.knowledge .evidence{{font-size:.92em}}.knowledge nav a{{display:inline-block;margin-right:1rem}}</style>
</head><body><a class="skip" href="#main">Skip to content</a>
<header class="mast"><a class="brand" href="{prefix}index.html">Moon Twin</a>
<nav aria-label="Main"><a href="{prefix}index.html">Welcome</a><a href="{prefix}knowledge/index.html">Knowledge</a><a href="{prefix}docs/sites.html">Landing sites</a></nav></header>
<main id="main" class="reading-page knowledge"><h1>{html.escape(title)}</h1>{content}</main>
<footer><span>Moon Twin · Evidence access prototype</span><a href="{prefix}docs/reuse.html">Sources and reuse</a></footer></body></html>
"""


def entity_markdown(entity, claims, snapshot, reviewed_against):
    text = [f"# {entity['name']}", "", entity["description"], "",
            COVERAGE, "", f"Knowledge snapshot: {snapshot}", f"Review baseline: {reviewed_against}", ""]
    for claim in claims:
        scope = claim["applicability"]
        text.extend([f"## {claim['title']}", "", f"Claim ID: {claim['id']}", "",
                     claim["statement"], "", f"Evidence: {claim['evidence_type']}; assessment: {claim['assessment']}.",
                     f"Applicability: {scope['time_basis']}; {scope['note']}",
                     f"Interval: {scope['valid_from'] or 'not specified'} to {scope['valid_until'] or 'not specified'}; specified end is exclusive.",
                     f"Modes: {', '.join(scope['modes'])}.",
                     f"Uncertainty: {claim['uncertainty']['status']}; {claim['uncertainty']['note']}", "",
                     "### Limitations", ""])
        text.extend("- " + limitation for limitation in claim["limitations"])
        text.extend(["", "### Evidence records", ""])
        for evidence in claim["evidence"]:
            text.extend([
                f"- {evidence['relation']}: [{evidence['path']}]({evidence['url']}); {evidence['kind']}: {evidence['locator'] or '(whole text)'}.",
                f"  SHA-256: {evidence['sha256']}",
                "  Excerpt: " + normalized(evidence["excerpt"]),
            ])
            if "citation" in evidence:
                text.append(f"  Citation: {evidence['citation']}; excerpt locator: {evidence['excerpt_locator']}")
            for source in evidence["source_urls"]:
                text.append(f"  Source {source['id']}: [{source['title']}]({source['url']})")
        if claim["related_claims"]:
            text.extend(["", "Related claim IDs: " + ", ".join(claim["related_claims"])])
        text.append("")
    return "\n".join(text).rstrip() + "\n"


def entity_html(entity, claims, snapshot):
    esc = html.escape
    content = [f"<p>{esc(entity['description'])}</p><p>{esc(COVERAGE)}</p>",
               f'<p><a href="{esc(entity["id"])}.json">Structured records</a> · <a href="{esc(entity["id"])}.md" download>Markdown download</a></p>',
               f'<details class="technical"><summary>Version and interpretation</summary><p>Knowledge snapshot: <code>{esc(snapshot)}</code>. This identifies the input and producer bytes. Review baseline and hashes are in the <a href="../manifest.json">manifest</a>.</p><p>Evidence type, assessment, physical uncertainty and historical applicability are separate. A limitation is part of the record.</p></details>']
    content.append('<nav aria-label="Claims">' + " ".join(f'<a href="#{esc(c["id"])}">{esc(c["title"])}</a>' for c in claims) + "</nav>")
    for claim in claims:
        scope = claim["applicability"]
        content.extend([
            f'<section id="{esc(claim["id"])}"><h2>{esc(claim["title"])}</h2><p>{esc(claim["statement"])}</p>',
            f'<p><strong>{esc(claim["evidence_type"])}</strong> · {esc(claim["assessment"])}</p>',
            f'<div id="{esc(claim["id"])}-scope"><h3>Applicability</h3><p>{esc(scope["note"])}</p>',
            f'<p>{esc(scope["time_basis"])} · {esc(", ".join(scope["modes"]))}<br>From {esc(scope["valid_from"] or "not specified")} to {esc(scope["valid_until"] or "not specified")}; specified end is exclusive.</p></div>',
            f'<p>Uncertainty: <strong>{esc(claim["uncertainty"]["status"])}</strong>. {esc(claim["uncertainty"]["note"])}</p>',
            "<h3>Limitations</h3><ul>" + "".join("<li>" + esc(item) + "</li>" for item in claim["limitations"]) + "</ul>",
            '<h3>Evidence records</h3><div class="evidence">',
        ])
        for number, evidence in enumerate(claim["evidence"], 1):
            content.append(f'<div id="{esc(claim["id"])}-evidence-{number}"><p>{esc(evidence["relation"])}: <a href="{esc(evidence["url"], quote=True)}">{esc(evidence["path"])}</a><br>{esc(evidence["kind"])}: <code>{esc(evidence["locator"] or "(whole text)")}</code></p>')
            content.append("<blockquote>" + esc(normalized(evidence["excerpt"])) + "</blockquote>")
            if "citation" in evidence:
                content.append("<p>" + esc(evidence["citation"]) + " · " + esc(evidence["excerpt_locator"]) + "</p>")
            if evidence["source_urls"]:
                content.append("<p>Underlying sources: " + " · ".join(
                    f'<a href="{esc(source["url"], quote=True)}">{esc(source["id"])}</a>' for source in evidence["source_urls"]) + "</p>")
            content.append(f'<details><summary>Byte identity</summary><code>{esc(evidence["sha256"])}</code></details></div>')
        content.append("</div></section>")
    return page(entity["name"], "\n".join(content), depth=2, markdown=entity["id"] + ".md")


def build(root=ROOT):
    documents = load_documents(root)
    catalogue = load_catalogue(root)
    document = {
        "entities": [entity for doc in documents.values() for entity in doc["entities"]],
        "claims": [claim for doc in documents.values() for claim in doc["claims"]],
        "scope": "\n".join(site + ": " + doc["scope"] for site, doc in documents.items()),
        "reviewed_against": sorted({doc["reviewed_against"] for doc in documents.values()}),
    }
    context = json.loads(repository_file(CONTEXT, root).read_text(encoding="utf-8"))
    dependencies = {SCHEMA, CONTEXT, "data/sources.tsv", *PRODUCERS}
    dependencies.update(CLAIM_DIR + "/" + site + ".json" for site in documents)
    dependencies.update(evidence["path"] for claim in document["claims"] for evidence in claim["evidence"])
    inputs = [{"path": path, "sha256": digest(repository_file(path, root))} for path in sorted(dependencies)]
    snapshot = "sha256:" + hashlib.sha256(encoded(inputs)).hexdigest()
    claims = [claim for doc in documents.values() for claim in enrich(doc, catalogue, root)]
    resources = []
    outputs = {}
    for entity in sorted(document["entities"], key=lambda item: item["id"]):
        selected = [claim for claim in claims if claim["entity_id"] == entity["id"]]
        site = selected[0]["applicability"]["site"]
        stem = "knowledge/entities/" + entity["id"]
        outputs[stem + ".json"] = encoded({"schema_version": "0.1.0", "snapshot_id": snapshot,
                                          "entity": entity, "claims": selected, "coverage_note": COVERAGE})
        outputs[stem + ".md"] = entity_markdown(entity, selected, snapshot, documents[site]["reviewed_against"]).encode("utf-8")
        outputs[stem + ".html"] = entity_html(entity, selected, snapshot).encode("utf-8")
        resources.append({"id": entity["id"], "site": site, "name": entity["name"], "description": entity["description"],
                          "claim_ids": [claim["id"] for claim in selected],
                          "html": stem + ".html", "json": stem + ".json", "markdown": stem + ".md"})
    outputs["knowledge/context.jsonld"] = encoded(context)
    outputs["knowledge/graph.jsonld"] = encoded(graph_export(document, claims, catalogue, context, snapshot))
    outputs["knowledge/search-index.json"] = encoded({
        "schema_version": "0.1.0", "snapshot_id": snapshot, "scope": document["scope"],
        "coverage_note": COVERAGE, "claims": claims,
    })
    esc = html.escape
    links = ""
    for site in documents:
        links += "<h2>" + esc(site) + "</h2><ul>" + "".join(f'<li><a href="entities/{esc(row["id"])}.html">{esc(row["name"])}</a> — {esc(row["description"])}</li>' for row in resources if row["site"] == site) + "</ul>"
    overview = f"""<p>Find a supported statement, its historical or model scope, and the evidence and limitations that travel with it.</p>
<p>{esc(document['scope'])}</p><p>{esc(COVERAGE)}</p>
{links}
<h2>Use these resources</h2><p>The pages are readable without WebGL or JavaScript. They also have structured JSON and Markdown representations. The first offline query tool returns matching records, not generated answers.</p>
<p>For an overview of demonstrated comparisons and unresolved accuracy, read the <a href="../docs/model-status.html">state of the model</a>. The explorer's <a href="../surface.html#scene-evidence">Evidence &amp; access menu</a> also links these records when the 3D view is unavailable.</p>
<p><code>python3 -B tools/query_knowledge.py "Is the flag still standing?" --entity apollo11-flag --mode now</code></p>
<p>Queries can specify an entity, UTC and observing mode. The same records retain a distinction between historical state, model capability and observation coverage.</p>
<h2>Machine access</h2><ul>
<li><a href="manifest.json">Manifest, coverage and input hashes</a></li>
<li><a href="graph.jsonld">JSON-LD graph</a> · <a href="context.jsonld">Graph context</a></li>
<li><a href="search-index.json">Retrieval index</a></li>
<li><a href="../llms.txt">Compact agent navigation</a></li>
<li><a href="../ro-crate-metadata.json">Repository research metadata</a></li>
<li><a href="vocabulary.html">Vocabulary and evidence semantics</a></li>
</ul><p>Snapshot: <code>{esc(snapshot)}</code>. Review baseline: <code>{esc(', '.join(document['reviewed_against']))}</code>. Input changes require review; the manifest does not claim that its review baseline contains these later generated pages.</p>
<p><a href="{REPOSITORY}/issues/11">Implementation roadmap</a> · <a href="{REPOSITORY}/blob/main/docs/knowledge-access.md">Architecture and reproduction</a></p>
"""
    outputs["knowledge/index.html"] = page("Explore the evidence", overview).encode("utf-8")
    terms = context["@context"]
    vocabulary = "<p>These terms describe reviewed claims and their support. They do not assign a universal confidence score or promote citations into independent validation.</p>"
    vocabulary += "<dl>" + "".join(
        f'<dt id="{esc(key)}"><code>{esc(key)}</code></dt><dd>{esc(value if isinstance(value, str) else value["@id"])}</dd>'
        for key, value in terms.items() if not key.startswith("@")) + "</dl>"
    vocabulary += "<p>A null interval bound is not an observation of an object at every time. Interpret the time basis, note and stated limitations. JSON records retain null values; RDF exports preserve the accompanying explicit status and meaning.</p>"
    outputs["knowledge/vocabulary.html"] = page("Knowledge vocabulary", vocabulary).encode("utf-8")
    llms = [
        "# Moon Twin", "", "> A scientific prototype with dated evidence, reconstructed historical states and explicitly scoped model outputs.",
        "", "This file is generated from the reviewed knowledge slice. It is an optional navigation aid, not a crawler guarantee.",
        "", "## Evidence access", "",
        f"- [Knowledge entry]({BASE}knowledge/index.html): reviewed claims and limitations.",
        f"- [Manifest]({BASE}knowledge/manifest.json): coverage, review baseline, snapshot identity and exact input hashes.",
        f"- [JSON-LD graph]({BASE}knowledge/graph.jsonld): claims, entities and qualified evidence links.",
        f"- [Retrieval index]({BASE}knowledge/search-index.json): bounded offline lexical lookup.",
        "", "## Topics", "",
    ]
    llms.extend(f"- [{row['name']}]({BASE}{row['markdown']}): {row['description']}" for row in resources)
    llms.extend(["", "## Interpretation", "", COVERAGE,
                 "Keep measured, reconstructed, computed and illustrative content distinct. A passed regression is not independent physical validation. Historical presence does not establish current pose.",
                 "", "## Further reading", "",
                 f"- [Scientific guide]({BASE}docs/model-guide.html): model concepts and limitations.",
                 f"- [State of the model]({BASE}docs/model-status.html): dated capabilities, comparisons and unresolved accuracy.",
                 f"- [Assumptions]({BASE}docs/assumptions.html): implementation choices and primary evidence.",
                 f"- [Research metadata]({BASE}ro-crate-metadata.json): file provenance and reuse records.", ""])
    outputs["llms.txt"] = "\n".join(llms).encode("utf-8")
    sitemap_paths = ["index.html", "knowledge/index.html", "knowledge/vocabulary.html",
                     "docs/model-guide.html", "docs/model-status.html", "docs/apollo11.html", "docs/assumptions.html",
                     *[row["html"] for row in resources]]
    outputs["sitemap.xml"] = ('<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        "".join("  <url><loc>" + esc(BASE + path) + "</loc></url>\n" for path in sitemap_paths) +
        "</urlset>\n").encode("utf-8")
    manifest = {
        "schema_version": "0.1.0", "snapshot_id": snapshot,
        "reviewed_against": document["reviewed_against"],
        "documents": {site: {"reviewed_against": doc["reviewed_against"], "scope": doc["scope"]}
                      for site, doc in documents.items()},
        "reviewed_against_meaning": "Scientific source review baseline; not a claim that this commit contains the generated knowledge files. The input hashes identify actual reviewed and producer bytes.",
        "scope": document["scope"], "coverage_note": COVERAGE,
        "counts": {"entities": len(resources), "claims": len(claims)},
        "generator": "tools/build_knowledge.py", "producer_dependencies": list(PRODUCERS),
        "inputs": inputs, "resources": resources,
        "outputs": [{"path": path, "sha256": hashlib.sha256(content).hexdigest()}
                    for path, content in sorted(outputs.items())],
        "graph": "knowledge/graph.jsonld", "index": "knowledge/search-index.json",
        "rights": {"reference": "docs/reuse.html", "note": "Existing component terms apply; no new general licence is inferred."},
    }
    outputs["knowledge/manifest.json"] = encoded(manifest)
    return outputs


def site_links(content, resources):
    for site in sorted({row["site"] for row in resources}):
        for marker in ("<!-- evidence:" + site + " -->", "<!-- /evidence:" + site + " -->"):
            if content.count(marker) != 1:
                raise ValueError("Missing or duplicate site evidence marker: " + marker)
    def replace(match):
        site = match[1]
        links = " · ".join('<a href="../' + html.escape(row["html"], quote=True) + '">' +
                           html.escape(row["name"]) + '</a>' for row in resources if row["site"] == site)
        return "<!-- evidence:" + site + " -->" + (" · " + links if links else "") + "<!-- /evidence:" + site + " -->"
    return re.sub(r"<!-- evidence:([a-z0-9-]+) -->.*?<!-- /evidence:\1 -->", replace, content, flags=re.S)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verify deterministic exports without writing.")
    args = parser.parse_args()
    try:
        outputs = build()
        # This maintained page is not a knowledge input: its generated links must
        # not feed back into the snapshot hash or the declared-input-only build.
        sites = repository_file("docs/sites.html")
        resources = json.loads(outputs["knowledge/manifest.json"])["resources"]
        outputs["docs/sites.html"] = site_links(sites.read_text(encoding="utf-8"), resources).encode("utf-8")
        stale = [path for path, content in outputs.items()
                 if not (ROOT / path).is_file() or (ROOT / path).read_bytes() != content]
        expected = {path for path in outputs if path.startswith("knowledge/")}
        extra = {path.relative_to(ROOT).as_posix() for path in (ROOT / "knowledge").rglob("*")
                 if path.is_file()} - expected
        if extra:
            raise ValueError("Unmanaged/obsolete generated knowledge files require review: " + ", ".join(sorted(extra)))
        if args.check and stale:
            raise ValueError("Regenerate knowledge, then FAIR metadata: " + ", ".join(stale))
        if not args.check:
            for path, content in outputs.items():
                target = ROOT / path
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(content)
        print(("Verified" if args.check else "Generated") + f" {len(outputs)} knowledge resources; no network or model inference.")
    except (ValueError, KeyError, json.JSONDecodeError) as error:
        parser.exit(1, str(error) + "\n")


if __name__ == "__main__":
    main()
