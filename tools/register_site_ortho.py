#!/usr/bin/env python3
"""Record a lander tie to an LROC NAC DTM orthoimage.

Run --fetch CACHE_DIR RECORD, add picks, then run --compute RECORD.
--check RECORD verifies the completed record offline.

Stored MAP_SCALE and A_AXIS_RADIUS are in metres per pixel and metres.
window.line and window.sample identify the 1-based upper-left pixel.
The .bin file is the cropped 61 × 61 window in row-major uint16 LE order;
window.sha256 hashes those bytes, not the PNG or the full-width rows.
"""

import argparse
import hashlib
import http.client
import json
import math
from pathlib import Path
import re
import struct
import sys
import urllib.error
import urllib.parse
import urllib.request
import zlib


BASE = "https://pds.mcp.nasa.gov/"
HALF, SIZE, ZOOM = 30, 61, 12
INT_FIELDS = "RECORD_BYTES LINES LINE_SAMPLES SAMPLE_BITS".split()
REAL_FIELDS = (
    "MAP_SCALE LINE_PROJECTION_OFFSET SAMPLE_PROJECTION_OFFSET "
    "CENTER_LATITUDE CENTER_LONGITUDE A_AXIS_RADIUS"
).split()
LABEL_FIELDS = INT_FIELDS + REAL_FIELDS + ["SAMPLE_TYPE"]
RESULT_FIELDS = "east_m north_m distance_m".split()


def require(ok, message):
    if not ok:
        raise ValueError(message)


def keys(obj, required, optional=()):
    require(isinstance(obj, dict), "expected an object")
    missing = set(required) - obj.keys()
    unknown = obj.keys() - set(required) - set(optional)
    require(not missing and not unknown,
            f"missing keys: {sorted(missing)}; unknown keys: {sorted(unknown)}")


def unique_object(pairs):
    obj = {}
    for name, value in pairs:
        require(name not in obj, f"duplicate key: {name}")
        obj[name] = value
    return obj


def number(value, name):
    require(type(value) in (int, float) and math.isfinite(value),
            f"{name}: expected a finite number")


def text(value, name):
    require(isinstance(value, str) and bool(value.strip()),
            f"{name}: expected nonempty text")


def url(value):
    require(isinstance(value, str) and value.startswith(BASE)
            and not any(c.isspace() or ord(c) < 32 for c in value),
            f"URL must start with {BASE} and contain no whitespace")


def validate_label(label):
    keys(label, LABEL_FIELDS)
    for name in INT_FIELDS:
        require(type(label[name]) is int and label[name] > 0,
                f"{name}: expected a positive integer")
    for name in REAL_FIELDS:
        number(label[name], name)
    require(label["SAMPLE_TYPE"] == "LSB_UNSIGNED_INTEGER"
            and label["SAMPLE_BITS"] == 16, "expected unsigned 16-bit LE samples")
    require(label["RECORD_BYTES"] >= 2 * label["LINE_SAMPLES"],
            "image row does not fit in RECORD_BYTES")
    require(label["MAP_SCALE"] > 0 and label["A_AXIS_RADIUS"] > 0,
            "MAP_SCALE and A_AXIS_RADIUS must be positive")


def validate(record, mode):
    keys(record, ("schema_version", "site", "cited", "images", "picks"))
    require(record["schema_version"] == "1.0.0", "unsupported schema_version")
    text(record["site"], "site")
    cited = record["cited"]
    keys(cited, ("latitude_deg", "longitude_east_deg", "source_url"))
    number(cited["latitude_deg"], "latitude_deg")
    number(cited["longitude_east_deg"], "longitude_east_deg")
    require(isinstance(cited["source_url"], str) and cited["source_url"].startswith("https://"),
            "source_url must be an https URL")
    require(isinstance(record["images"], list), "images must be an array")
    require(isinstance(record["picks"], list), "picks must be an array")

    images = {}
    for image in record["images"]:
        required = ["product_id", "url", "label_url", "note"]
        optional = ["label", "window"]
        keys(image, required + (optional if mode == "check" else
                                ["label"] if mode == "compute" else []), optional)
        pid = image["product_id"]
        require(isinstance(pid, str) and re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]*", pid),
                "invalid product_id")
        require(pid not in images, f"duplicate product_id: {pid}")
        images[pid] = image
        url(image["url"])
        url(image["label_url"])
        require(isinstance(image["note"], str), "note must be text")
        if "label" in image:
            validate_label(image["label"])
        if "window" in image:
            window = image["window"]
            keys(window, ("line", "sample", "sha256"))
            for name in ("line", "sample"):
                require(type(window[name]) is int and window[name] >= 1,
                        f"window.{name}: expected a positive integer")
            digest = window["sha256"]
            require(isinstance(digest, str) and re.fullmatch(r"[0-9a-f]{64}", digest),
                    "invalid window.sha256")

    for pick in record["picks"]:
        required = ["product_id", "line", "sample", "pick_uncertainty_px", "picked_by"]
        keys(pick, required + (["result"] if mode == "check" else []), ("result",))
        text(pick["product_id"], "pick.product_id")
        require(pick["product_id"] in images, "pick refers to an unknown product_id")
        text(pick["picked_by"], "picked_by")
        for name, minimum in (("line", 1), ("sample", 1), ("pick_uncertainty_px", 0)):
            number(pick[name], name)
            require(pick[name] >= minimum, f"invalid pick.{name}")
        if "result" in pick:
            keys(pick["result"], RESULT_FIELDS)
            for name in RESULT_FIELDS:
                number(pick["result"][name], name)
    return images


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


OPENER = urllib.request.build_opener(NoRedirect())


def get_range(address, start, end):
    url(address)
    request = urllib.request.Request(address, headers={
        "Range": f"bytes={start}-{end}",
        "User-Agent": "moon-twin",
        "Accept-Encoding": "identity",
    })
    with OPENER.open(request, timeout=60) as response:
        match = re.fullmatch(rf"bytes {start}-{end}/(\d+)",
                             response.headers.get("Content-Range", ""))
        require(response.status == 206 and match and int(match[1]) > end,
                f"invalid range response for {address} ({start}-{end})")
        length = end - start + 1
        data = response.read(length + 1)
        require(len(data) == length, f"wrong range length for {address}")
        return data, int(match[1])


def read_label(image):
    address = image["label_url"]
    data, total = get_range(address, 0, 0)
    limit = min(total, 1024 * 1024)
    while True:
        # A label can be attached to the IMG; stop at its standalone END.
        clean = re.sub(r"/\*.*?(?:\*/|\Z)", "", data.decode("ascii", "replace"),
                       flags=re.S)
        end = re.search(r"(?m)^[ \t]*END[ \t]*(?:\r?\n|\Z)", clean)
        if end and (end[0].endswith("\n") or len(data) == total):
            break
        require(len(data) < limit, f"no PDS3 END found in {address}")
        chunk, size = get_range(address, len(data), min(len(data) + 4096, limit) - 1)
        require(size == total, f"label size changed: {address}")
        data += chunk

    fields = dict(re.findall(r"(?m)^[ \t]*(\^?[A-Z][A-Z_0-9]*)[ \t]*=[ \t]*([^\r\n]+)",
                             clean[:end.start()]))
    label = {}
    for name in LABEL_FIELDS:
        require(name in fields, f"missing PDS3 field: {name}")
        value, _, unit = fields[name].partition("<")
        value = value.strip().strip('"')
        unit = unit.strip().rstrip(">").strip().upper()
        if name in INT_FIELDS:
            label[name] = int(value)
        elif name in REAL_FIELDS:
            label[name] = float(value)
            if name in ("MAP_SCALE", "A_AXIS_RADIUS"):
                if name == "MAP_SCALE":
                    unit = unit.removesuffix("/PIXEL")
                require(unit in ("KM", "KILOMETER", "KILOMETERS",
                                 "M", "METER", "METERS"), f"unsupported or missing {name} unit")
                if unit.startswith("K"):
                    label[name] *= 1000
        else:
            label[name] = value
    validate_label(label)

    # Follow a PDS3 image pointer when supplied. Without one, use the
    # one-record IMG header layout from the reference ortho script.
    rb = label["RECORD_BYTES"]
    pointer = fields.get("^IMAGE")
    if pointer is None:
        return label, rb
    pointer = pointer.strip()
    detached = re.fullmatch(r'(?:\(\s*"([^"]+)"\s*,\s*(.*?)\s*\)|"([^"]+)")', pointer)
    if detached:
        filename = detached[1] or detached[3]
        path = urllib.parse.unquote(urllib.parse.urlsplit(image["url"]).path)
        require(filename == path.rsplit("/", 1)[-1], "^IMAGE points to a different file")
        pointer = detached[2] or "1"
    match = re.fullmatch(r"(\d+)\s*(?:<\s*(BYTES|RECORDS)\s*>)?", pointer, re.I)
    require(match and int(match[1]) >= 1, f"unsupported ^IMAGE pointer: {pointer}")
    return label, (int(match[1]) - 1) * (1 if (match[2] or "").upper() == "BYTES" else rb)


def cited_pixel(cited, label):
    radius = label["A_AXIS_RADIUS"]
    scale = label["MAP_SCALE"]
    x = (radius * math.radians(cited["longitude_east_deg"] - label["CENTER_LONGITUDE"])
         * math.cos(math.radians(label["CENTER_LATITUDE"])))
    y = radius * math.radians(cited["latitude_deg"])
    return (label["LINE_PROJECTION_OFFSET"] + 1 - y / scale,
            label["SAMPLE_PROJECTION_OFFSET"] + 1 + x / scale)


def png(window):
    pixels = struct.unpack(f"<{SIZE * SIZE}H", window)
    valid = sorted(p for p in pixels if p > 2)
    lo, hi = (valid[len(valid) // 100], valid[len(valid) * 995 // 1000]) if valid else (0, 1)
    span = max(1, hi - lo)
    scanlines = bytearray()
    for start in range(0, len(pixels), SIZE):
        row = b"".join(bytes([max(0, min(255, 255 * (p - lo) // span))]) * ZOOM
                       for p in pixels[start:start + SIZE])
        scanlines.extend((b"\0" + row) * ZOOM)

    def chunk(kind, data):
        return (struct.pack(">I", len(data)) + kind + data
                + struct.pack(">I", zlib.crc32(kind + data)))

    side = SIZE * ZOOM
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", side, side, 8, 0, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(scanlines)) + chunk(b"IEND", b""))


def fetch(image, cited, cache):
    label, data_offset = read_label(image)
    line, sample = cited_pixel(cited, label)
    l0, s0 = round(line) - HALF, round(sample) - HALF
    require(1 <= l0 <= label["LINES"] - SIZE + 1
            and 1 <= s0 <= label["LINE_SAMPLES"] - SIZE + 1,
            f"{image['product_id']}: the cited window extends outside the image")
    rb = label["RECORD_BYTES"]
    start = data_offset + (l0 - 1) * rb
    rows, _ = get_range(image["url"], start, start + rb * SIZE - 1)
    column = (s0 - 1) * 2
    window = b"".join(rows[i + column:i + column + 2 * SIZE]
                      for i in range(0, len(rows), rb))
    pid = image["product_id"]
    (cache / f"{pid}.bin").write_bytes(window)
    (cache / f"{pid}.png").write_bytes(png(window))
    image["label"] = label
    image["window"] = {"line": l0, "sample": s0, "sha256": hashlib.sha256(window).hexdigest()}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group(required=True)
    modes.add_argument("--fetch", type=Path, metavar="CACHE_DIR")
    modes.add_argument("--compute", action="store_true")
    modes.add_argument("--check", action="store_true")
    parser.add_argument("record", type=Path)
    args = parser.parse_args()
    mode = "fetch" if args.fetch is not None else "check" if args.check else "compute"

    record = json.loads(args.record.read_text(encoding="utf-8"), object_pairs_hook=unique_object)
    images = validate(record, mode)
    if mode == "fetch":
        args.fetch.mkdir(parents=True, exist_ok=True)
        for image in images.values():
            fetch(image, record["cited"], args.fetch)
        for pick in record["picks"]:
            pick.pop("result", None)
    else:
        for index, pick in enumerate(record["picks"]):
            label = images[pick["product_id"]]["label"]
            line, sample = cited_pixel(record["cited"], label)
            scale = label["MAP_SCALE"]
            east = (pick["sample"] - sample) * scale
            north = (line - pick["line"]) * scale
            result = {"east_m": east, "north_m": north, "distance_m": math.hypot(east, north)}
            for name, value in result.items():
                number(value, name)
                if args.check:
                    require(abs(pick["result"][name] - value) <= 0.001,
                            f"picks[{index}].result.{name} differs by more than 0.001 m")
            if not args.check:
                pick["result"] = result
    if not args.check:
        args.record.write_text(json.dumps(record, indent=2, allow_nan=False) + "\n",
                               encoding="utf-8")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, OverflowError, http.client.HTTPException) as exc:
        print(f"register_site_ortho: {exc}", file=sys.stderr)
        sys.exit(1)
