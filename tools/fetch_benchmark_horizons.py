#!/usr/bin/env python3
"""Acquire a new, immutable Horizons benchmark snapshot (Python standard library).

This is a manual reference acquisition, not a live-data ingestion service.
Requests are serial, bounded, and checked before one atomic directory promotion.
Existing output directories are never replaced. See the exact query specification
and raw response bytes in each snapshot for reproducibility.
"""
import argparse
import csv
import hashlib
import json
import math
import os
from pathlib import Path
import re
import shutil
import tempfile
import time
from datetime import datetime, timedelta, timezone
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, quote
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
ENDPOINT = "https://ssd.jpl.nasa.gov/api/horizons.api"
API_DOC = "https://ssd-api.jpl.nasa.gov/doc/horizons.html"
COMMON = {
    "format": "json", "CENTER": "coord@301", "COORD_TYPE": "GEODETIC",
    "SITE_COORD": "23.47314,0.67416,0", "EPHEM_TYPE": "OBSERVER",
    "QUANTITIES": "4,13,30", "TIME_TYPE": "UT", "TIME_DIGITS": "FRACSEC",
    "ANG_FORMAT": "DEG", "CSV_FORMAT": "YES", "EXTRA_PREC": "YES",
    "OBJ_DATA": "YES", "MAKE_EPHEM": "YES", "APPARENT": "AIRLESS",
    "CAL_FORMAT": "CAL", "CAL_TYPE": "GREGORIAN", "REF_SYSTEM": "ICRF",
    "ELEV_CUT": "-90", "SKIP_DAYLT": "NO",
}
POINTS = [
    {"epoch_utc": "1969-07-21T18:00:00Z", "role": "legacy_regression"},
    {"epoch_utc": "2024-04-08T18:00:00Z", "role": "prospective_model_comparison"},
    {"epoch_utc": "2025-03-14T06:58:51Z", "role": "legacy_regression"},
    {"epoch_utc": "2026-03-03T11:00:00Z", "role": "prospective_model_comparison"},
    {"epoch_utc": "2030-01-01T00:00:00Z", "role": "prospective_model_comparison"},
]
SPEC = {
    "schema_version": "0.2.0", "source_id": "horizons", "endpoint": ENDPOINT,
    "api_documentation": API_DOC,
    "purpose": "Fixed model intercomparison at Eagle; no observational validation or parameter fitting",
    "common_parameters": COMMON,
    "point_epochs": POINTS,
    "epoch_selection": "Dates fixed before comparing newly retrieved values to Moon Twin. Prospective means unused by this project's prior tests, not independent of Astronomy Engine development.",
    "eclipse_series": {"start_utc": "2025-03-14T04:00:00Z", "stop_utc": "2025-03-14T10:00:00Z", "interval_count": 720, "sample_seconds": 30, "expected_rows": 721},
    "series_sampling": "Unitless STEP_SIZE=720 divides six hours into 720 intervals; coarser 60/120 s series are derived by subsampling the same response.",
    "time_note": "Horizons UT is interpreted as UTC only for these dates after 1962. Future UTC uses Horizons' last-known leap-second assumptions, preserved in the raw response.",
    "uncertainty_note": "Printed precision and sample spacing are not ephemeris uncertainty. No physical uncertainty is supplied by these quantity selections.",
    "targets": [{"body": "Sun", "command": "10"}, {"body": "Earth", "command": "399"}],
}


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def encode_json(value):
    return (json.dumps(value, indent=2, ensure_ascii=False, allow_nan=False) + "\n").encode("utf-8")


def utc_now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def api_params(body, kind):
    params = dict(COMMON, COMMAND=body["command"])
    if kind == "points":
        params["TLIST_TYPE"] = "CAL"
        params["TLIST"] = [p["epoch_utc"].replace("T", " ").removesuffix("Z") for p in POINTS]
    else:
        params.update(START_TIME="2025-03-14 04:00:00", STOP_TIME="2025-03-14 10:00:00", STEP_SIZE="720")
    return params


def request_url(params):
    encoded = {k: v if k == "format" else " ".join("'" + d + "'" for d in v)
               if isinstance(v, list) else "'" + v + "'" for k, v in params.items()}
    return ENDPOINT + "?" + urlencode(encoded, quote_via=quote)


def header_value(header, name):
    matches = re.findall(r"^" + re.escape(name) + r"\s*:\s*(.+)$", header, re.M)
    if len(matches) != 1:
        raise ValueError("Missing/duplicate Horizons header: " + name)
    return matches[0].strip()


def validate_definitions(definitions):
    sections = list(re.finditer(r"^\s*'([^']+)'\s*=\s*$", definitions, re.M))
    expected = {"Azimuth_(a-app), Elevation_(a-app),": "DEGREES", "Ang-diam,": "ARCSECONDS", "TDB-UT,": "SECONDS"}
    if len(sections) != len(expected):
        raise ValueError("Unexpected column definitions")
    found = set()
    for i, section in enumerate(sections):
        name = section.group(1)
        text = definitions[section.start():sections[i + 1].start() if i + 1 < len(sections) else len(definitions)]
        units = re.findall(r"\bUnits:\s*([A-Z]+)\b", text)
        if name not in expected or name in found or units != [expected[name]]:
            raise ValueError("Missing/incorrect unit declarations for " + name)
        found.add(name)
    normalized = " ".join(definitions.split())
    if not all(text in normalized for text in (
            "Times PRIOR to 1962 are UT1", "Times AFTER 1962 are in UTC",
            "For 1962 and later, the difference is with respect to UTC (TDB-UTC)")):
        raise ValueError("Unrecognized UT/UTC definition")


def validate(raw, kind, body):
    payload = json.loads(raw)
    if not isinstance(payload, dict):
        raise ValueError("Invalid JSON object")
    if payload.get("error"):
        raise ValueError("Horizons error: " + str(payload["error"]))
    signature = payload.get("signature", {})
    if not isinstance(signature, dict) or signature.get("source") != "NASA/JPL Horizons API" or not isinstance(signature.get("version"), str) or not signature["version"]:
        raise ValueError("Missing or unexpected API signature")
    result = payload.get("result", "")
    if not isinstance(result, str) or result.count("$$SOE") != 1 or result.count("$$EOE") != 1 or result.index("$$EOE") < result.index("$$SOE"):
        raise ValueError("Missing/duplicate Horizons table delimiters")
    header, rest = result.split("$$SOE")
    table, definitions = rest.split("$$EOE")
    expected_header = ["Date__(UT)__HR:MN:SC.fff", "", "", "Azimuth_(a-app)", "Elevation_(a-app)", "Ang-diam", "TDB-UT", ""]
    headers = [line for line in header.splitlines() if "Date__(" in line]
    if len(headers) != 1 or [x.strip() for x in next(csv.reader(headers))] != expected_header:
        raise ValueError("Unexpected time/angle columns or units")
    validate_definitions(definitions)
    if header_value(header, "Atmos refraction") != "NO (AIRLESS)":
        raise ValueError("Reference must use airless apparent coordinates")
    if any(header_value(header, name) != value for name, value in (
            ("Time format", "CAL"), ("Calendar mode", "Gregorian"), ("RA format", "DEG"),
            ("Table format", "Comma Separated Values (spreadsheet)"))):
        raise ValueError("Unsupported header conventions")
    target = header_value(header, "Target body name")
    center = header_value(header, "Center body name")
    if not target.startswith(body["body"] + " (" + body["command"] + ")") or not center.startswith("Moon (301)"):
        raise ValueError("Unexpected target or center")
    target_source = re.search(r"\{source:\s*([^}]+)\}", target)
    center_source = re.search(r"\{source:\s*([^}]+)\}", center)
    if not target_source or not center_source:
        raise ValueError("Missing ephemeris versions")
    geodetic = header_value(header, "Center geodetic")
    if "{E-lon(deg),Lat(deg),Alt(km)}" not in geodetic:
        raise ValueError("Unknown site-coordinate conventions")
    site = list(map(float, geodetic.split("{")[0].split(",")))
    requested_site = list(map(float, COMMON["SITE_COORD"].split(",")))
    if len(site) != 3 or any(not math.isfinite(value) or abs(value - expected) > 1e-8 for value, expected in zip(site, requested_site)):
        raise ValueError("Returned observer differs from requested site")
    rows = []
    for fields in csv.reader(line for line in table.splitlines() if line.strip()):
        fields = [s.strip() for s in fields]
        if len(fields) != 8 or fields[-1] != "":
            raise ValueError("Unexpected number of columns")
        if not re.fullmatch(r"\d{4}-[A-Z][a-z]{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3}", fields[0]):
            raise ValueError("Unsupported calendar timestamp precision")
        epoch = datetime.strptime(fields[0], "%Y-%b-%d %H:%M:%S.%f").replace(tzinfo=timezone.utc)
        if epoch.year < 1962:
            raise ValueError("UT before 1962 is not UTC")
        if fields[1] not in {"", "*"} or fields[2] not in {"", "i"}:
            raise ValueError("Unexpected lunar observer flags")
        if any(not re.fullmatch(r"[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?", field) for field in fields[3:7]):
            raise ValueError("Non-numeric/missing table value")
        vals = list(map(float, fields[3:7]))
        if not all(math.isfinite(x) for x in vals) or not (0 <= vals[0] < 360 and -90 <= vals[1] <= 90 and 0 < vals[2] <= 648000 and 0 < vals[3] < 1000):
            raise ValueError("Invalid angle or diameter")
        if rows and epoch <= rows[-1]:
            raise ValueError("Duplicate/nonmonotonic epochs")
        rows.append(epoch)
    if kind == "points":
        expected = [datetime.fromisoformat(p["epoch_utc"].replace("Z", "+00:00")) for p in POINTS]
    else:
        start = datetime(2025, 3, 14, 4, tzinfo=timezone.utc)
        expected = [start + timedelta(seconds=30 * n) for n in range(721)]
    if rows != expected:
        raise ValueError("Returned epoch coverage differs from predeclared query")
    return signature, {
        "target": target, "center": center,
        "target_ephemeris": target_source.group(1).strip(),
        "center_ephemeris": center_source.group(1).strip(),
        "center_rotation": header_value(header, "Center pole/equ"),
        "center_geodetic": geodetic,
        "center_radii": header_value(header, "Center radii"),
        "target_radii": header_value(header, "Target radii"),
        "eop_file": header_value(header, "EOP file"),
        "eop_coverage": header_value(header, "EOP coverage"),
        "header_text": header,
    }, len(rows)


def fetch(url, timeout, attempts):
    last_error = None
    for attempt in range(attempts):
        try:
            req = Request(url, headers={"User-Agent": "MoonTwin-benchmark/0.2 (manual archival reference acquisition)"})
            with urlopen(req, timeout=timeout) as response:
                if response.status != 200 or response.headers.get_content_type() != "application/json":
                    raise ValueError("Unexpected HTTP status or content type")
                raw = response.read(2_000_001)
                if len(raw) > 2_000_000:
                    raise ValueError("Response exceeds bounded 2 MB limit")
                headers = {key.lower(): value for key, value in response.headers.items()
                           if key.lower() in {"date", "content-type", "content-length", "etag", "last-modified", "server", "content-location"}}
                return raw, {"status": response.status, "headers": headers}, utc_now()
        except HTTPError as exc:
            if exc.code not in {429, 500, 502, 503, 504}:
                raise
            last_error = exc
        except (URLError, TimeoutError) as exc:
            last_error = exc
        if attempt + 1 < attempts:
            time.sleep(min(2 ** attempt, 4))
    raise RuntimeError("Horizons unavailable after bounded attempts") from last_error


def acquire(out, timeout=25, attempts=3):
    out = out.resolve()
    if out.exists():
        raise ValueError("Refusing to overwrite an existing snapshot; choose a new --out directory")
    out.relative_to(ROOT)  # Keep recorded paths portable within the repository.
    out.parent.mkdir(parents=True, exist_ok=True)
    staging = Path(tempfile.mkdtemp(prefix=".horizons-acquire-", dir=out.parent))
    try:
        spec_bytes = encode_json(SPEC)
        (staging / "query-spec.json").write_bytes(spec_bytes)
        producer_bytes = Path(__file__).read_bytes()
        (staging / "acquisition-script.py").write_bytes(producer_bytes)
        records = []
        for kind in ("points", "eclipse"):
            for body in SPEC["targets"]:
                record_id = kind + "-" + body["body"].lower()
                params = api_params(body, kind)
                url = request_url(params)
                raw, http, retrieved_at = fetch(url, timeout, attempts)
                signature, metadata, count = validate(raw, kind, body)
                filename = record_id + ".json"
                (staging / filename).write_bytes(raw)
                records.append({
                    "id": record_id, "body": body["body"],
                    "kind": "points" if kind == "points" else "eclipse_series",
                    "path": (out / filename).relative_to(ROOT).as_posix(),
                    "sha256": sha256(raw), "bytes": len(raw),
                    "request_url": url, "request_parameters": params,
                    "retrieved_at_utc": retrieved_at, "http": http,
                    "api_signature": signature, "metadata": metadata, "row_count": count,
                })
                print(record_id + ": " + str(count) + " rows, " + str(len(raw)) + " bytes", flush=True)
        manifest = {
            "schema_version": "0.2.0", "snapshot_id": "horizons-" + out.name,
            "source_id": "horizons", "evidence_type": "computed_reference_model",
            "query_spec_path": (out / "query-spec.json").relative_to(ROOT).as_posix(),
            "query_spec_sha256": sha256(spec_bytes),
            "acquired_by": {"path": (out / "acquisition-script.py").relative_to(ROOT).as_posix(), "canonical_path": "tools/fetch_benchmark_horizons.py", "sha256": sha256(producer_bytes)},
            "raw_byte_policy": "Response bodies are retained byte-for-byte; only the separate manifest is generated locally.",
            "retrieval_policy": {"serial": True, "timeout_seconds": timeout, "max_attempts": attempts, "max_response_bytes": 2000000},
            "api_version_note": "The documentation's displayed version can differ from the actual response signature; actual versions and response layout are retained and checked.",
            "uncertainty": {"physical_ephemeris": None, "center_frame_equivalence_to_moon_twin": None, "future_utc_leap_seconds": "Horizons last-known leap-second assumption"},
            "records": records,
        }
        (staging / "manifest.json").write_bytes(encode_json(manifest))
        if out.exists():
            raise ValueError("Snapshot appeared during acquisition; refusing replacement")
        os.rename(staging, out)
    except BaseException:
        shutil.rmtree(staging)
        raise
    return manifest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=ROOT / "benchmarks/fixtures/horizons/v1")
    parser.add_argument("--timeout", type=float, default=25)
    parser.add_argument("--attempts", type=int, default=3)
    args = parser.parse_args()
    if not (0 < args.timeout <= 60 and 1 <= args.attempts <= 3):
        parser.error("timeout must be in (0,60], attempts in [1,3]")
    try:
        acquire(args.out, args.timeout, args.attempts)
    except (ValueError, RuntimeError, HTTPError, URLError, TimeoutError, OSError) as exc:
        parser.exit(1, "Acquisition failed without promoting a snapshot: " + str(exc) + "\n")


if __name__ == "__main__":
    main()
