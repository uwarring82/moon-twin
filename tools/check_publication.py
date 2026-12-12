"""Verify visitor links, research references, video streams and scene-aligned captions offline."""
import json
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
TOURS = ROOT / "tours"


class VisitorPage(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if "id" in attrs:
            self.ids.add(attrs["id"])
        for attr in ("href", "src", "poster"):
            if attrs.get(attr):
                self.links.append(attrs[attr])


def verify_links():
    pages = {f: VisitorPage(f) for d in (ROOT, TOURS, ROOT / "docs") for f in d.glob("*.html")}
    pages.update({f: VisitorPage(f) for f in (ROOT / "knowledge").rglob("*.html")})
    for file, page in pages.items():
        for link in page.links:
            url = urlsplit(link)
            if url.scheme or url.netloc:
                continue
            target = (file.parent / unquote(url.path)).resolve() if url.path else file
            if target.is_dir():
                target /= "index.html"
            assert target.is_file() and ROOT in target.parents, (file.name, link)
            if url.fragment and target in pages:
                assert unquote(url.fragment) in pages[target].ids, (file.name, link)


def seconds(vtt):
    hours, minutes, value = vtt.split(":")
    return int(hours) * 3600 + int(minutes) * 60 + float(value)


def words(text):
    return " ".join(text.split())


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
    verify_links()
    tours = json.loads((TOURS / "cues.json").read_text())["tours"]
    assert sorted(t["duration"] for t in tours) == [30, 100, 300]
    for tour in tours:
        verify_tour(tour)
