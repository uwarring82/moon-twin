"""Verify visitor links, recording provenance, streams and scene-aligned captions offline."""
import hashlib
import json
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
TOURS = ROOT / "tours"


class VisitorPage(HTMLParser):
    VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}

    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        self.elements = []
        self.by_id = {}
        self.stack = []
        self.text = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        node = {"tag": tag, "attrs": attrs, "text": [], "links": [],
                "parent": self.stack[-1] if self.stack else None}
        self.elements.append(node)
        if "id" in attrs:
            self.ids.add(attrs["id"])
            self.by_id[attrs["id"]] = node
        for attr in ("href", "src", "poster"):
            if attrs.get(attr):
                self.links.append(attrs[attr])
                for ancestor in [*self.stack, node]:
                    ancestor["links"].append(attrs[attr])
        if tag not in self.VOID:
            self.stack.append(node)

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i]["tag"] == tag:
                del self.stack[i:]
                break

    def handle_data(self, text):
        self.text.append(text)
        for node in self.stack:
            node["text"].append(text)

    def text_at(self, identifier):
        return words(" ".join(self.by_id[identifier]["text"]))


def publication_target(file, link, root, website):
    """Resolve a published project link locally, without probing external hosts."""
    url = urlsplit(link)
    site = urlsplit(website)
    prefix = site.path.rstrip("/")
    path = unquote(url.path)
    if url.scheme or url.netloc:
        # Other repositories on the same host are outside this publication.
        # Scheme-relative links inherit the published HTTPS scheme.
        scheme = url.scheme or site.scheme
        if (scheme not in {"http", "https"} or url.hostname != site.hostname or
                url.port not in {None, 443 if scheme == "https" else 80}):
            return None
        if path != prefix and not path.startswith(prefix + "/"):
            return None
        target = root / path[len(prefix):].lstrip("/")
    elif path.startswith("/"):
        # A leading slash addresses the GitHub Pages host, not the repository.
        assert path == prefix or path.startswith(prefix + "/"), (file.name, link, "missing published project prefix")
        target = root / path[len(prefix):].lstrip("/")
    else:
        target = file.parent / path if path else file
    target = target.resolve()
    assert target == root or root in target.parents, (file.name, link, "link escapes publication root")
    if target.is_dir():
        target = (target / "index.html").resolve()
    assert root in target.parents, (file.name, link, "link escapes publication root")
    assert target.is_file(), (file.name, link, "missing published target")
    return target


def verify_links(root=ROOT, website=None):
    root = root.resolve()
    if website is None:
        website = json.loads((root / "data/metadata/project.json").read_text(encoding="utf-8"))["website"]
    # Scan visitor pages and generated knowledge pages. Archived third-party HTML is not
    # recursively crawled. Linked HTML is parsed lazily to verify its fragments.
    pages = {f: VisitorPage(f) for d in (root, root / "tours", root / "docs") for f in d.glob("*.html")}
    pages.update({f: VisitorPage(f) for f in (root / "knowledge").rglob("*.html")})
    fragment_pages = dict(pages)
    for file, page in pages.items():
        for link in page.links:
            target = publication_target(file, link, root, website)
            if target is None:
                continue
            fragment = urlsplit(link).fragment
            if fragment and target.suffix.lower() in {".html", ".htm"}:
                if target not in fragment_pages:
                    fragment_pages[target] = VisitorPage(target)
                assert unquote(fragment) in fragment_pages[target].ids, (file.name, link, "missing HTML fragment")
    return pages


def seconds(vtt):
    hours, minutes, value = vtt.split(":")
    return int(hours) * 3600 + int(minutes) * 60 + float(value)


def words(text):
    return " ".join(text.split())


def verify_recordings(cues, pages):
    record = json.loads((TOURS / "recordings.json").read_text(encoding="utf-8"))
    assert record["schema_version"] == "1.0.0"
    assert record["status"] == "earlier-model-snapshot"
    assert (record["edition"], record["edition_date"]) == (cues["version"], cues["date"])
    # Publication is traceable, but it does not establish a capture time or a
    # rendering checkout for the retained edition. Keep those unknowns explicit.
    assert record["recorded_at"] is None and record["model_revision"] is None
    assert record["missing_provenance"] and record["publication_role"]
    revision = record["publication_revision"]
    assert re.fullmatch(r"[0-9a-f]{40}", revision), "publication revision must be pinned"
    publication = urlsplit(record["publication_url"])
    assert (publication.scheme, publication.netloc, publication.path) == (
        "https", "github.com", f"/uwarring82/moon-twin/tree/{revision}"), "publication URL must identify the retained revision"

    def original_bytes(item):
        path = (TOURS / item["path"]).resolve()
        assert TOURS in path.parents, item["path"]
        assert hashlib.sha256(path.read_bytes()).hexdigest() == item["sha256"], (
            item["path"], "original recording bytes changed; publish and identify a derivative")

    assert record["cue_sheet"]["path"] == "cues.json"
    original_bytes(record["cue_sheet"])
    media = {item["id"]: item for item in record["media"]}
    assert len(media) == len(record["media"]), "duplicate recording identity"
    assert set(media) == {tour["id"] for tour in cues["tours"]}
    review = json.loads((TOURS / record["review_record"]).read_text(encoding="utf-8"))
    home = pages[ROOT / "index.html"]
    changes = home.text_at("tour-model-changes").lower()
    assert all(term in changes for term in ("landed", "equipment", "sandbox")), "homepage omits model differences"

    for name, item in media.items():
        assert item["path"] == name + ".mp4" and item["captions"]["path"] == name + ".vtt"
        original_bytes(item)
        original_bytes(item["captions"])
        reviewed = {sample["sha256"] for sample in review["samples"] if sample["file"] == item["path"]}
        assert reviewed == {item["sha256"]}, (name, "recording differs from the retained frame review")
        for file, page, notice_id, prefix in (
                ("index.html", home, name + "-snapshot", "tours/"),
                (name + ".html", pages[TOURS / (name + ".html")], "recording-snapshot", "")):
            matching = [node for node in page.elements if node["tag"] == "video"
                        and prefix + item["path"] in node["links"]]
            assert len(matching) == 1, (file, name, "one player per original recording")
            video = matching[0]
            descriptions = video["attrs"].get("aria-describedby", "").split()
            assert notice_id in descriptions, (file, name, "player must name its snapshot notice")
            assert all(identifier in page.by_id for identifier in descriptions), (file, descriptions)
            notice = page.by_id[notice_id]
            assert notice["attrs"].get("data-recording") == name, (file, "notice identifies the wrong recording")
            assert notice["parent"] is video["parent"], (file, "snapshot notice must accompany its player")
            siblings = [node for node in page.elements if node["parent"] is video["parent"]]
            assert abs(siblings.index(notice) - siblings.index(video)) == 1, (file, "snapshot notice must sit beside its player")
            text = page.text_at(notice_id).lower()
            assert "earlier model snapshot" in text, (file, "missing earlier-model warning")
            assert "edition " + record["edition"] in text and record["edition_date"] in text, (file, "film edition/date")
            assert "recording" in text and ("revision" in text or "checkout" in text), (file, "capture provenance")
            assert "unknown" in text or "not retained" in text or "not recorded" in text, (file, "missing capture provenance must remain explicit")
            assert any(revision in link and "github.com/uwarring82/moon-twin/" in link
                       for link in notice["links"]), (file, "missing pinned original publication link")
            assert "publication" in text or "archive" in text, (file, "archive must not be presented as a verified rendering revision")
            if prefix:
                assert "tour-model-changes" in descriptions, (file, name, "player must name current-model differences")
                assert f"tours/{name}.html#recording-snapshot" in notice["links"]
            else:
                assert all(term in text for term in ("simulated", "utc", "elapsed film time")), (file, "scene time must be distinct from recording time")
                assert all(term in text for term in ("landed", "equipment", "sandbox")), (file, "model differences")
                assert "recordings.json" in notice["links"], (file, "machine-readable provenance")
                assert any(link.startswith("../docs/") for link in notice["links"]), (file, "current model guide")
    scripts = (TOURS / "scripts.md").read_text(encoding="utf-8").lower()
    assert "earlier model snapshot" in scripts and revision in scripts, "shot list omits recording snapshot provenance"
    print("Recording provenance: original cue sheet, 3 films and 3 captions; snapshot notices at all 6 players")


def verify_current_guides(pages):
    # These are current entry points. Dated handoffs and original narration are
    # historical records and must not be rewritten to satisfy current wording.
    paths = (ROOT / "index.html", ROOT / "docs/model-guide.html", ROOT / "docs/apollo11.html")
    for path in paths:
        text = words(" ".join(pages[path].text)).lower()
        assert all(term in text for term in ("complete", "landed", "descent", "ascent")), path.name
    for path in (*paths, ROOT / "surface.html", ROOT / "README.md", ROOT / "HANDOFF.md"):
        text = (words(" ".join(pages[path].text)) if path in pages
                else path.read_text(encoding="utf-8")).lower()
        for obsolete in ("its geometry is currently missing", "unregistered instrument positions",
                         "matching the available descent-stage geometry", "equipment geometry is not reconstructed"):
            assert obsolete not in text, (path.name, obsolete)
    history = pages[ROOT / "docs/model-guide.html"].text_at("history").lower()
    assert "approximate" in history and "registration" in history, "retain approximate display registration"
    assert "deployment" in history and "unresolved" in history, "retain unresolved deployment times"
    assert "proxy" in history and "timing" in history, "retain ascent and timing uncertainty"
    print("Current guides: complete landed vehicle, post-ascent descent stage and unresolved registration/deployment")


def verify_tour(tour):
    name, duration = tour["id"], tour["duration"]
    movie = TOURS / (name + ".mp4")
    probe = subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format",
                                     "-of", "json", str(movie)])
    media = json.loads(probe)
    streams = {s["codec_type"]: s for s in media["streams"]}
    assert streams["video"]["codec_name"] == "h264" and streams["audio"]["codec_name"] == "aac", name
    assert streams["subtitle"]["codec_name"] == "mov_text", name
    assert abs(float(media["format"]["duration"]) - duration) < .05, name
    for kind in ("audio", "video"):
        assert abs(float(streams[kind]["duration"]) - duration) < .05, (name, kind)
    assert int(streams["video"]["nb_frames"]) == 24 * duration, name

    blocks = (TOURS / (name + ".vtt")).read_text(encoding="utf-8").strip().split("\n\n")
    assert blocks.pop(0) == "WEBVTT", name
    cues = tour["cues"]
    assert cues[0]["start"] == 0 and cues[-1]["end"] == duration, name
    assert all(a["end"] == b["start"] for a, b in zip(cues, cues[1:])), name
    voices = [[] for cue in cues]
    previous = 0
    for block in blocks:
        timing, caption = block.split("\n", 1)
        start, end = map(seconds, timing.split(" --> "))
        assert previous <= start < end <= duration, (name, timing)
        shot = next((i for i, cue in enumerate(cues) if cue["start"] <= start < end <= cue["end"]), None)
        assert shot is not None, (name, timing, "caption crosses a cut")
        voices[shot].append(caption)
        previous = end
    for cue, lines in zip(cues, voices):
        assert words(" ".join(lines)) == words(cue["voice"]), (name, cue["start"], "caption differs from script")
    print(f"{name}: {duration} s, {streams['video']['nb_frames']} frames, {len(cues)} narrated shots")


if __name__ == "__main__":
    pages = verify_links()
    cues = json.loads((TOURS / "cues.json").read_text())
    verify_recordings(cues, pages)
    verify_current_guides(pages)
    tours = cues["tours"]
    assert sorted(t["duration"] for t in tours) == [30, 100, 300]
    for tour in tours:
        verify_tour(tour)
