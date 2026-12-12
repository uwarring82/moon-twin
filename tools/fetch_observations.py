"""Bounded observation ingest and deterministic replay (Python standard library).

No observation here is propagated to the Moon. The manifest is promoted only
after every required product has passed validation; failure writes status.json
but leaves the previous manifest and its raw evidence intact.
"""

import argparse
from datetime import datetime, timedelta, timezone
import gzip
import hashlib
import json
import math
import os
from pathlib import Path
import tempfile
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
VERSION = "1.0.0"
NOAA_FIELDS = {
    "mag": [
        ("magnetic_field_magnitude", "nT", None, ["bt"], True),
        ("magnetic_field_gse", "nT", "GSE", ["bx_gse", "by_gse", "bz_gse"], False),
    ],
    "wind": [
        ("proton_speed", "km/s", None, ["proton_speed"], True),
        ("proton_density", "cm^-3", None, ["proton_density"], True),
        ("proton_temperature", "K", None, ["proton_temperature"], True),
    ],
}


def utc_now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def instant(value, allow_naive=False):
    """Require an explicit UTC offset except for NOAA's documented UTC time_tag."""
    if not isinstance(value, str):
        raise ValueError("Timestamp must be a string")
    stamp = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if stamp.tzinfo is None:
        if not allow_naive:
            raise ValueError("Timestamp has no timezone")
        stamp = stamp.replace(tzinfo=timezone.utc)
    return stamp.astimezone(timezone.utc)


def canonical_time(value, allow_naive=False):
    return instant(value, allow_naive).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def decode(raw):
    def reject_constant(value):
        raise ValueError("Non-finite JSON constant: " + value)
    return json.loads(raw, parse_constant=reject_constant)


def json_bytes(value):
    return (json.dumps(value, indent=2, ensure_ascii=False, allow_nan=False) + "\n").encode()


def atomic_write(path, raw):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as handle:
        name = handle.name
        try:
            handle.write(raw)
            handle.flush()
            os.fsync(handle.fileno())
        except BaseException:
            os.unlink(name)
            raise
    try:
        os.replace(name, path)
    finally:
        if os.path.exists(name):
            os.unlink(name)


def number(value, nonnegative=False, fill=None):
    if value is None or value == fill:
        return None
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        raise ValueError("Measurement is not a finite JSON number")
    return None if nonnegative and value < 0 else value


def usable(sample):
    return sample["value"] is not None and sample["quality"]["status"] not in {"missing", "flagged"}


def sample_quality(row, value):
    flags = {key: val for key, val in row.items()
             if key == "overall_quality" or key.endswith("_flag")}
    for val in flags.values():
        if val is not None and (isinstance(val, bool) or not isinstance(val, (int, float)) or not math.isfinite(val)):
            raise ValueError("Unexpected provider quality flag")
    status = "missing" if value is None else (
        "flagged" if any(flag not in (0, None) for flag in flags.values()) else
        "provisional" if flags and all(flag == 0 for flag in flags.values()) else "unassessed")
    return {"status": status, "flags": flags}


def normalize_noaa(payload, product):
    if not isinstance(payload, list) or not payload:
        raise ValueError("NOAA product must be a nonempty array of objects")
    specifications = NOAA_FIELDS[product]
    required = {"time_tag", "active", "source"} | {key for spec in specifications for key in spec[3]}
    selected, duplicates, inactive = {}, 0, 0
    for row in payload:
        if not isinstance(row, dict) or not required.issubset(row):
            raise ValueError("NOAA schema changed or a required field is missing")
        if not isinstance(row["active"], bool) or not isinstance(row["source"], str) or not row["source"].strip():
            raise ValueError("NOAA active/source metadata is invalid")
        stamp = canonical_time(row["time_tag"], allow_naive=True)
        if not row["active"]:
            inactive += 1
            continue
        # A conflicting active record must not be resolved by arbitrary array order.
        if stamp in selected:
            if selected[stamp] != row:
                raise ValueError("Conflicting duplicate or multiple active sources at " + stamp)
            duplicates += 1
        else:
            selected[stamp] = row
    if not selected:
        raise ValueError("NOAA product has no active spacecraft samples")
    series = []
    for identifier, unit, frame, fields, nonnegative in specifications:
        samples = []
        for stamp, row in sorted(selected.items()):
            values = [number(row[key], nonnegative) for key in fields]
            value = None if any(v is None for v in values) else values[0] if len(values) == 1 else values
            samples.append({"time": stamp, "value": value, "source": row["source"],
                            "active": True, "quality": sample_quality(row, value), "uncertainty": None})
        if not any(usable(sample) for sample in samples):
            raise ValueError("No usable samples for " + identifier)
        series.append({"id": identifier, "quantity": identifier, "unit": unit, "frame": frame,
                       "input_id": product, "cadence_seconds": 60, "max_gap_seconds": 900,
                       "uncertainty": None,
                       "uncertainty_reason": "Not supplied in the operational product; no uncertainty inferred from active or sample count.",
                       "samples": samples})
    return series, {"raw_rows": len(payload), "active_rows": len(selected),
                    "inactive_rows": inactive, "identical_duplicates_removed": duplicates}


def coverage(series):
    times = [sample["time"] for item in series for sample in item["samples"]]
    return {"start": min(times), "end": max(times), "end_exclusive": False}


def noaa_manifest(products, retrieved_at):
    config = json.loads((ROOT / "data/environment/streams.json").read_text())["now"]
    result = {"schema_version": VERSION, "id": config["id"], "mode": "now", "status": "available",
              "kind": "observed-upstream", "retrieved_at": canonical_time(retrieved_at),
              "transform": {"id": "normalize-noaa-rtsw", "version": VERSION, "code": "tools/fetch_observations.py",
                            "sha256": digest(Path(__file__).read_bytes())},
              "source_id": config["source_id"], "documentation": config["documentation"],
              "location": config["location"], "stale_after_seconds": config["stale_after_seconds"],
              "selection": config["selection"], "quality_policy": config["quality_policy"],
              "lunar_surface_estimate": None,
              "lunar_surface_estimate_reason": "No spacecraft-to-Moon propagation, wake, magnetotail or charging model is validated here.",
              "inputs": [], "series": []}
    for product in config["products"]:
        raw, response = products[product["id"]]
        series, counts = normalize_noaa(decode(raw), product["id"])
        result["series"].extend(series)
        sha = digest(raw)
        result["inputs"].append({"id": product["id"], "source_id": config["source_id"],
                                 "url": product["url"], "media_type": "application/json",
                                 "retrieved_at": response.get("retrieved_at", result["retrieved_at"]),
                                 "http_last_modified": response.get("last_modified"),
                                 "http_etag": response.get("etag"),
                                 "product_version": None,
                                 "product_version_reason": "Mutable operational feed has no release identifier; exact bytes identified by SHA-256.",
                                 "sha256": sha, "raw_path": "raw/" + sha + ".json.gz",
                                 "compression": "gzip", "byte_length": len(raw),
                                 "rights_reference": config["rights_reference"],
                                 "coverage": coverage(series), "counts": counts})
    result["coverage"] = coverage(result["series"])
    # Keep a small UI window; the complete upstream response is retained as raw
    # evidence, with its own full coverage and row counts above.
    cutoff = instant(result["coverage"]["end"]) - timedelta(seconds=config["retained_span_seconds"])
    for item in result["series"]:
        item["samples"] = [s for s in item["samples"] if instant(s["time"]) >= cutoff]
        if not item["samples"]:
            raise ValueError("Required product does not overlap the retained observation window")
    result["coverage"] = coverage(result["series"])
    result["retained_span_seconds"] = config["retained_span_seconds"]
    validate_manifest(result)
    return result


def fetch_product(url, timeout=15, attempts=2, retry_delay=60, max_bytes=12582912, opener=urlopen, sleep=time.sleep):
    """NOAA asks retries be at least one minute apart; no retry on permanent 4xx."""
    if not 1 <= attempts <= 2 or not 1 <= timeout <= 30 or retry_delay != 60:
        raise ValueError("Bounded policy requires 1–2 attempts, timeout 1–30 s and 60 s retry delay")
    for attempt in range(attempts):
        try:
            request = Request(url, headers={"User-Agent": "MoonTwin/1.0 (+https://github.com/uwarring82/moon-twin)", "Accept": "application/json"})
            with opener(request, timeout=timeout) as response:
                raw = response.read(max_bytes + 1)
                if len(raw) > max_bytes:
                    raise ValueError("Product exceeds configured response size limit")
                decode(raw)
                return raw, {"retrieved_at": utc_now(), "last_modified": response.headers.get("Last-Modified"),
                             "etag": response.headers.get("ETag")}
        except (HTTPError, URLError, TimeoutError, OSError) as exc:
            permanent = isinstance(exc, HTTPError) and 400 <= exc.code < 500 and exc.code != 429
            if permanent or attempt + 1 == attempts:
                raise
            sleep(retry_delay)


def promote(output, manifest, products):
    """Raw objects first; atomic manifest pointer last. Never delete earlier evidence."""
    output = Path(output)
    for source in manifest["inputs"]:
        raw = products[source["id"]][0]
        if digest(raw) != source["sha256"]:
            raise ValueError("Input checksum changed before promotion")
        path = output / source["raw_path"]
        compressed = gzip.compress(raw, mtime=0)
        if path.exists():
            compressed = path.read_bytes()
            if gzip.decompress(compressed) != raw:
                raise ValueError("Content-addressed raw object differs")
        else:
            atomic_write(path, compressed)
        source["stored_sha256"] = digest(compressed)
    validate_manifest(manifest)
    atomic_write(output / "manifest.json", json_bytes(manifest))


def fetch_now(output, fetcher=fetch_product):
    output = Path(output)
    config = json.loads((ROOT / "data/environment/streams.json").read_text())["now"]
    attempt_at = utc_now()
    try:
        products = {p["id"]: fetcher(p["url"], timeout=config["timeout_seconds"], attempts=config["max_attempts"],
                                     retry_delay=config["retry_delay_seconds"], max_bytes=config["max_response_bytes"])
                    for p in config["products"]}
        manifest = noaa_manifest(products, utc_now())
        if (instant(manifest["coverage"]["end"]) - instant(manifest["retrieved_at"])).total_seconds() > 60:
            raise ValueError("Upstream observations are implausibly in the future")
        previous_path = output / "manifest.json"
        if previous_path.exists():
            previous = json.loads(previous_path.read_text())
            old_series = {item["id"]: item for item in previous["series"]}
            for item in manifest["series"]:
                previous_item = old_series.get(item["id"])
                if previous_item and instant(item["samples"][-1]["time"]) < instant(previous_item["samples"][-1]["time"]):
                    raise ValueError("Required product has regressed to an older observation window: " + item["id"])
        for item in manifest["series"]:
            latest = next((sample for sample in reversed(item["samples"]) if usable(sample)), None)
            if latest is None:
                raise ValueError("No usable samples in retained window for " + item["id"])
            age = (instant(manifest["retrieved_at"]) - instant(latest["time"])).total_seconds()
            if age > manifest["stale_after_seconds"]:
                raise ValueError("Required product exceeds the observation freshness window: " + item["id"])
        promote(output, manifest, products)
        status = {"schema_version": VERSION, "attempted_at": attempt_at, "completed_at": utc_now(),
                  "status": "success", "error": None, "manifest": "manifest.json",
                  "last_success_at": manifest["retrieved_at"]}
    except (ValueError, KeyError, TypeError, HTTPError, URLError, TimeoutError, OSError) as exc:
        previous = output / "manifest.json"
        try:
            last_success = json.loads(previous.read_text())["retrieved_at"] if previous.exists() else None
        except (ValueError, KeyError, OSError):
            last_success = None
        status = {"schema_version": VERSION, "attempted_at": attempt_at, "completed_at": utc_now(),
                  "status": "failed", "error": type(exc).__name__ + ": " + str(exc),
                  "manifest": "manifest.json" if previous.exists() else None, "last_success_at": last_success}
        atomic_write(output / "status.json", json_bytes(status))
        raise
    atomic_write(output / "status.json", json_bytes(status))
    return manifest


def hapi_series(payload, definitions, input_id, source):
    if payload.get("status", {}).get("code") != 1200:
        raise ValueError("HAPI response did not succeed")
    parameters = {item["name"]: (i, item) for i, item in enumerate(payload["parameters"])}
    time_index, time_info = parameters["Time"]
    if time_info["units"] != "UTC":
        raise ValueError("Unsupported HAPI time scale")
    unique = {}
    for row in payload["data"]:
        if len(row) != len(parameters):
            raise ValueError("HAPI row has wrong width")
        stamp = canonical_time(row[time_index])
        if stamp in unique and unique[stamp] != row:
            raise ValueError("Conflicting HAPI duplicate")
        unique[stamp] = row
    result = []
    for identifier, native, unit, expected_native_unit, frame, max_gap in definitions:
        index, metadata = parameters[native]
        if metadata["units"] != expected_native_unit:
            raise ValueError("HAPI units changed for " + native)
        fill = float(metadata["fill"]) if metadata.get("fill") is not None else None
        samples = []
        for stamp, row in sorted(unique.items()):
            raw_value = row[index]
            if isinstance(raw_value, list):
                if len(raw_value) != 3:
                    raise ValueError("Expected a three-component vector")
                values = [number(v, fill=fill) for v in raw_value]
                value = None if any(v is None for v in values) else values
            else:
                value = number(raw_value, nonnegative=True, fill=fill)
            flag = row[parameters["thb_fgm_fgs_quality"][0]] if "thb_fgm_fgs_quality" in parameters else None
            quality = {"status": "missing" if value is None else "good" if flag == 0 else "unassessed" if flag is None else "flagged",
                       "flags": {"thb_fgm_fgs_quality": flag} if flag is not None else {}}
            samples.append({"time": stamp, "value": value, "source": source, "active": None,
                            "quality": quality, "uncertainty": None})
        result.append({"id": identifier, "quantity": identifier, "unit": unit, "frame": frame,
                       "input_id": input_id, "cadence_seconds": 60 if input_id == "position" else None,
                       "max_gap_seconds": max_gap, "uncertainty": None,
                       "uncertainty_reason": "The bundled HAPI subset contains no per-sample uncertainty.", "samples": samples})
    return result


def artemis_manifest():
    definitions = {
        "field": ("artemis-p1-field.json", [
            ("magnetic_field_magnitude", "thb_fgs_btotalQ", "nT", "nT", None, 10),
            ("magnetic_field_gse", "thb_fgs_gseQ", "nT", "nT GSE", "GSE", 10)]),
        "position": ("artemis-p1-position.json", [
            ("position_gse", "XYZ_GSE", "RE", "RE", "GSE", 90)])}
    registry = json.loads((ROOT / "data/environment/observations.json").read_text())
    result = {"schema_version": VERSION, "id": "artemis-p1-20250314", "mode": "replay", "status": "available",
              "kind": "observed-spacecraft", "retrieved_at": None, "retrieved_at_reason": "Original registry records a date only; per-input retrieval dates are retained without inventing time of day.",
              "transform": {"id": "normalize-artemis-hapi", "version": VERSION, "code": "tools/fetch_observations.py",
                            "sha256": digest(Path(__file__).read_bytes())},
              "source_id": "artemis-plasma", "documentation": "https://cdaweb.gsfc.nasa.gov/hapi",
              "location": "ARTEMIS P1 / THEMIS-B spacecraft. Earth-centred GSE vectors; native position in Earth radii (RE).",
              "coverage": {"start": "2025-03-14T06:58:00.000Z", "end": "2025-03-14T07:00:00.000Z", "end_exclusive": True},
              "lunar_surface_estimate": None, "lunar_surface_estimate_reason": "No calibrated transport model or field mapping to the lunar surface.",
              "inputs": [], "series": []}
    for input_id, (filename, fields) in definitions.items():
        provenance = registry[filename]
        raw = (ROOT / "data/environment" / filename).read_bytes()
        if digest(raw) != provenance["sha256"]:
            raise ValueError("Bundled HAPI source hash mismatch")
        series = hapi_series(decode(raw), fields, input_id, "ARTEMIS P1 / THEMIS-B")
        result["series"].extend(series)
        result["inputs"].append({"id": input_id, "source_id": provenance["source_id"], "url": provenance["url"],
                                 "raw_path": filename, "media_type": "application/json", "compression": None,
                                 "sha256": provenance["sha256"], "byte_length": len(raw),
                                 "retrieved_date": provenance["retrieved"], "retrieved_at": None,
                                 "product_version": None, "product_version_reason": "HAPI data response does not expose a source file revision.",
                                 "rights_reference": "https://cdaweb.gsfc.nasa.gov/", "coverage": coverage(series)})
    validate_manifest(result)
    return result


def validate_manifest(manifest, directory=None):
    """Strict operational checks; the published JSON Schema describes the contract."""
    if manifest["schema_version"] != VERSION or manifest["mode"] not in {"now", "replay"} or manifest["status"] != "available":
        raise ValueError("Unsupported observation manifest")
    ids = {item["id"] for item in manifest["inputs"]}
    if len(ids) != len(manifest["inputs"]):
        raise ValueError("Duplicate input IDs")
    if manifest.get("lunar_surface_estimate") is not None:
        raise ValueError("This adapter must not claim a lunar surface estimate")
    for source in manifest["inputs"]:
        if len(source["sha256"]) != 64 or not source["url"].startswith("https://"):
            raise ValueError("Invalid provenance link or checksum")
        if directory is not None:
            base = Path(directory).resolve()
            path = (base / source["raw_path"]).resolve()
            if not path.is_relative_to(base):
                raise ValueError("Raw path escapes manifest directory")
            stored = path.read_bytes()
            if source.get("stored_sha256") and digest(stored) != source["stored_sha256"]:
                raise ValueError("Stored raw checksum mismatch")
            raw = gzip.decompress(stored) if source["compression"] == "gzip" else stored
            if digest(raw) != source["sha256"] or len(raw) != source["byte_length"]:
                raise ValueError("Raw product checksum or length mismatch")
    series_ids = set()
    for item in manifest["series"]:
        if item["id"] in series_ids or item["input_id"] not in ids or not item["unit"]:
            raise ValueError("Invalid series metadata")
        series_ids.add(item["id"])
        previous = None
        for sample in item["samples"]:
            stamp = instant(sample["time"])
            if previous is not None and stamp <= previous:
                raise ValueError("Samples are not strictly increasing")
            previous = stamp
            value = sample["value"]
            if value is not None:
                for component in value if isinstance(value, list) else [value]:
                    number(component)
            if sample["quality"]["status"] not in {"good", "provisional", "unassessed", "flagged", "missing"}:
                raise ValueError("Unknown quality state")
            if sample["uncertainty"] is not None:
                raise ValueError("This adapter cannot invent measurement uncertainties")
    return manifest


def select_sample(manifest, identifier, requested_at, wall_clock=None):
    """Sample-and-hold bounded by coverage, age and quality; no silent interpolation."""
    requested = instant(requested_at)
    bounds = manifest["coverage"]
    start, end = instant(bounds["start"]), instant(bounds["end"])
    if manifest["mode"] == "replay" and (requested < start or requested > end or (bounds["end_exclusive"] and requested == end)):
        return {"status": "unavailable", "reason": "outside-coverage", "sample": None}
    item = next((row for row in manifest["series"] if row["id"] == identifier), None)
    if item is None:
        return {"status": "unavailable", "reason": "quantity-not-provided", "sample": None}
    candidates = [s for s in item["samples"] if instant(s["time"]) <= requested]
    if not candidates:
        return {"status": "unavailable", "reason": "no-earlier-sample", "sample": None}
    sample = candidates[-1]
    age = (requested - instant(sample["time"])).total_seconds()
    if not usable(sample):
        return {"status": "unavailable", "reason": "provider-quality-or-missing", "sample": sample, "age_seconds": age}
    if age > item["max_gap_seconds"]:
        return {"status": "stale" if manifest["mode"] == "now" else "unavailable", "reason": "sample-gap", "sample": sample, "age_seconds": age}
    if manifest["mode"] == "now" and wall_clock is not None:
        wall_age = (instant(wall_clock) - instant(sample["time"])).total_seconds()
        if wall_age < -60:
            return {"status": "unavailable", "reason": "future-sample", "sample": None}
        if wall_age > manifest["stale_after_seconds"]:
            return {"status": "stale", "reason": "observation-age", "sample": sample, "age_seconds": wall_age}
    return {"status": "available", "reason": None, "sample": sample, "age_seconds": age}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "data/environment/live")
    parser.add_argument("--replay", action="store_true", help="Regenerate the deterministic ARTEMIS replay only; no network")
    parser.add_argument("--rebuild-capture", action="store_true", help="Renormalize saved NOAA raw evidence using current code; retain original retrieval times, no network")
    parser.add_argument("--check", action="store_true", help="Verify bundled evidence and deterministic replay without network")
    args = parser.parse_args()
    replay_path = ROOT / "data/environment/replay-artemis.json"
    if args.check or args.rebuild_capture:
        manifest = json.loads((args.output / "manifest.json").read_text())
        validate_manifest(manifest, args.output)
        raw_products = {}
        for source in manifest["inputs"]:
            stored = (args.output / source["raw_path"]).read_bytes()
            raw = gzip.decompress(stored) if source["compression"] == "gzip" else stored
            raw_products[source["id"]] = (raw, {"retrieved_at": source["retrieved_at"], "last_modified": source["http_last_modified"], "etag": source["http_etag"]})
        regenerated = noaa_manifest(raw_products, manifest["retrieved_at"])
        if args.rebuild_capture:
            promote(args.output, regenerated, raw_products)
            print("Rebuilt capture from retained raw evidence; original observation and retrieval times unchanged.")
            return
        expected = json_bytes(artemis_manifest())
        if replay_path.read_bytes() != expected:
            raise ValueError("Replay drift: run python3 tools/fetch_observations.py --replay")
        validate_manifest(json.loads(replay_path.read_text()), replay_path.parent)
        for source, stored in zip(regenerated["inputs"], manifest["inputs"]):
            source["stored_sha256"] = stored["stored_sha256"]
        if regenerated != manifest:
            raise ValueError("Live snapshot does not reproduce with current transform: run --rebuild-capture after reviewing changes")
        print("Verified NOAA raw evidence and deterministic ARTEMIS replay.")
    elif args.replay:
        atomic_write(replay_path, json_bytes(artemis_manifest()))
        print("Wrote " + str(replay_path))
    else:
        manifest = fetch_now(args.output)
        print("Stored observations through " + manifest["coverage"]["end"] + "; freshness is evaluated at use time.")


if __name__ == "__main__":
    main()
