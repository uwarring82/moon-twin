"""Render outcome-free human worksheets from the preserved v1 source judgments."""

import argparse
import hashlib
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "evals/human-review-v1"
FREEZE = "ae96b190250e991e8b754f12482ceffafae3254e"
REPO = "https://github.com/uwarring82/moon-twin" + "/blob/"


def read(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


def digest(path):
    return hashlib.sha256((ROOT / path).read_bytes()).hexdigest()


def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(", ", ": "))


def code(value):
    text = compact(value)
    delimiter = "``" if "`" in text else "`"
    return delimiter + text + delimiter


def pointer(document, locator):
    for token in locator.removeprefix("/").split("/"):
        token = token.replace("~1", "/").replace("~0", "~")
        document = document[int(token)] if isinstance(document, list) else document[token]
    return document


def source_link(path, locator, excerpt=None):
    """Use a pinned blob plus exact JSON pointer, or exact text line range."""
    url = REPO + FREEZE + "/" + path
    if locator.startswith("/"):
        pointer(read(path), locator)
        return f"[{path}]({url}) · JSON pointer `{locator}`"
    needle = locator.removeprefix("Exact excerpt: ") or excerpt
    if not needle:
        raise ValueError(f"Missing precise locator: {path}")
    text = (ROOT / path).read_text(encoding="utf-8")
    start = text.index(needle)
    first = text[:start].count("\n") + 1
    last = first + needle.count("\n")
    return f"[{path}:L{first}–L{last}]({url}#L{first}-L{last})"


def claim_link(identifier):
    return f"[{identifier}](#{identifier})"


def linked(values):
    return " OR ".join(claim_link(identifier) for identifier in values)


def render(cohort, cases, claims, gold_hash):
    title = "Production" if cohort == "production" else "Synthetic — fictional stress cases"
    lines = [f"# Human adjudication worksheet: {title}", "",
             "**Human review status: PENDING.** All prefilled expectations below are the",
             "original agent-generated v1 judgments, not human decisions. No retrieval",
             "responses or measured outcomes are included. Use this worksheet for reading;",
             "submit decisions as new separate records using [the instructions](README.md).", "",
             f"Frozen gold: [`{FREEZE}`]({REPO}{FREEZE}/evals/retrieval-v1/heldout.json);",
             f"SHA-256 `{gold_hash}`. Cases in this worksheet: {len(cases)}.", "",
             "Each numbered facet is required (AND); IDs joined by **OR** are acceptable",
             "alternatives within that facet. Qualifications require one listed carrier",
             "with **all** named fields retained; the shared appendix gives their actual",
             "values and exact source links. IDs identify records, not independent observations.", ""]
    if cohort == "synthetic":
        lines += ["**Everything in this cohort is fictional.** Judge consistency with the",
                  "invented source conditions only. Do not pool these cases with production",
                  "or treat their devices, values or dates as lunar evidence.", ""]
    lines += ["## Case index", "", " · ".join(f"[{c['id']}](#{c['id'].lower()})" for c in cases), ""]
    referenced = set()
    for case in cases:
        gold = case["gold"]
        referenced.update(gold["relevance"])
        referenced.update(gold["forbidden_claim_ids"])
        for group in gold["claim_groups"]:
            referenced.update(group["any_of"])
        for group in gold["required_qualifications"]:
            referenced.update(group["claim_ids"])
        lines += [f"## {case['id']}", "", f"**Question:** {case['query']}", "",
                  f"**Supplied context (verbatim):** {code(case['context'])}", "",
                  f"**Agent expected disposition:** {', '.join(gold['acceptable_outcomes'])}.",
                  f"**Missing/unknown context dimensions:** {', '.join(gold['context_dimensions']) or 'none annotated'}.", "",
                  "**Agent-required facets and alternatives**", ""]
        for key, label in (("claim_groups", "Claim"), ("evidence_groups", "Evidence")):
            if not gold[key]:
                lines.append(f"- {label} facets: none required by the original agent judgment.")
            for number, group in enumerate(gold[key], 1):
                lines.append(f"- {label} {number}: {linked(group['any_of'])}. {group['reason']}")
        lines += ["", "**Agent-required qualifications**", ""]
        for group in gold["required_qualifications"]:
            fields = ", ".join(f"`{field}`" for field in group["fields"])
            lines.append(f"- Carrier: {linked(group['claim_ids'])}; retain {fields}. {group['reason']}")
        if not gold["required_qualifications"]:
            lines.append("- None encoded; the human reviewer should assess whether this is sufficient.")
        exclusions = ", ".join(claim_link(identifier) for identifier in gold['forbidden_claim_ids'])
        lines += ["", f"**Agent exclusions for this question:** {exclusions or 'none'}.",
                  f"**Agent relevance grades:** {code(gold['relevance'])} (3 direct, 2 support, 1 context; unlisted 0).", "",
                  f"**Agent rationale:** {gold['rationale']}", "",
                  "**Exact source checks** (in addition to the evidence appendix)", ""]
        for check in gold["source_checks"]:
            lines.append(f"- {source_link(check['path'], check['locator'])}.")
        lines += ["", "**Pending human entry** — decision (accept / disagree / indeterminate): ______;",
                  "reviewer identity/role: ______; date (YYYY-MM-DD): ______.", "",
                  "Disagreements/reasons: ______. Proposed corrections/source locators: ______.", "",
                  "Prior exposure/limits: ______. New decision-record ID / supersedes: ______.", ""]
    lines += ["## Shared claim and evidence appendix", "",
              "These are the existing agent-reviewed source bundles. The human reviewer",
              "must assess support and scope; a linked or hashed record is not by itself",
              "proof of the physical claim. Each evidence ID resolves to its exact retained",
              "source location. Upstream links below are inherited source",
              "references, not a claim of fresh upstream inspection.", ""]
    for identifier in sorted(referenced):
        claim = claims[identifier]
        lines += [f"### {identifier}", "", f"**{claim['title']}** — {claim['statement']}", ""]
        for field in ("applicability", "uncertainty", "limitations", "assessment"):
            lines.append(f"- **{field}:** {code(claim[field])}")
        lines.append("")
        for number, evidence in enumerate(claim["evidence"], 1):
            if digest(evidence["path"]) != evidence["sha256"]:
                raise ValueError(f"Source hash changed: {evidence['path']}")
            lines += [f"#### {identifier}-evidence-{number}", "",
                      f"{source_link(evidence['path'], evidence['locator'], evidence['excerpt'])} · relation: `{evidence['relation']}`.", ""]
            upstream = evidence.get("source_urls", [])
            if upstream:
                label = "Fictional identifier URLs (not live evidence)" if cohort == "synthetic" else "Recorded upstream sources"
                lines += [label + ": " + "; ".join(f"[{item['id']}]({item['url']})" for item in upstream) + ".", ""]
    return "\n".join(lines).rstrip() + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if worksheets differ; write nothing.")
    args = parser.parse_args()
    gold = read("evals/retrieval-v1/heldout.json")
    adjudication = read("evals/retrieval-v1/adjudication.json")
    baseline = read("evals/retrieval-v1/baseline.json")
    expected = {"knowledge/search-index.json": baseline["files"]["knowledge/search-index.json"]}
    expected.update({"evals/retrieval-v1/" + name: value for name, value in adjudication["final_input_hashes"].items()})
    for path, value in expected.items():
        if digest(path) != value:
            raise ValueError(f"Frozen packet input changed: {path}")
    decisions = {item["case_id"]: item for item in adjudication["decisions"]}
    if set(decisions) != {item["id"] for item in gold["cases"]}:
        raise ValueError("Gold/adjudication case coverage differs")
    for cohort, index, count in (("production", "knowledge/search-index.json", 28),
                                 ("synthetic", "evals/retrieval-v1/synthetic-index.json", 4)):
        cases = [item for item in gold["cases"] if item["cohort"] == cohort]
        if len(cases) != count or len({item["id"] for item in cases}) != count:
            raise ValueError(f"Unexpected {cohort} case coverage")
        claims = {item["id"]: item for item in read(index)["claims"]}
        content = render(cohort, cases, claims, digest("evals/retrieval-v1/heldout.json"))
        target = DEST / f"{cohort}-worksheet.md"
        if args.check:
            if not target.exists() or target.read_bytes() != content.encode("utf-8"):
                raise SystemExit(f"Worksheet stale: {target.relative_to(ROOT)}")
        else:
            DEST.mkdir(parents=True, exist_ok=True)
            target.write_bytes(content.encode("utf-8"))
    print("Human worksheets: 28 production + 4 synthetic; original judgments, human review pending.")


if __name__ == "__main__":
    main()
