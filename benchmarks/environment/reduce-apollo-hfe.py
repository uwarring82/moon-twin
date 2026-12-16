#!/usr/bin/env python3
"""Reduce the PDS Apollo heat-flow depth tables to the B102/B103 reference values.

Usage: python3 -I benchmarks/environment/reduce-apollo-hfe.py DIR_WITH_TABS
The raw tables are not committed; get them from the URL below. Their sha256 must match.
Selection rule is the frozen one in benchmarks/cases/B102.json and B103.json.
"""
import csv, hashlib, json, pathlib, statistics, sys, math
from datetime import datetime, timezone

URL = "https://pds-geosciences.wustl.edu/lunar/urn-nasa-pds-a15_17_hfe_concatenated/data/depth/"
HASHES = {"a15p1": "06dac4dae6fa", "a15p2": "fd4d5a3bd6a3", "a17p1": "44255d077924", "a17p2": "589cbe6dfbb6"}
CASES = {"B102": ("a15p1", "a15p2"), "B103": ("a17p1", "a17p2")}

def parse_utc(value):
    dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    return (dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)).astimezone(timezone.utc)

def reduce_table(data, table, start, end):
    sensors = []
    rows = {}
    for row in csv.DictReader(data.decode("ascii").splitlines()):
        utc = parse_utc(row["Time"])
        if parse_utc(start) <= utc <= parse_utc(end):
            rows.setdefault((int(row["depth"]), row["sensor"]), []).append((float(row["T"]), int(row["flags"]), utc))
    for (depth, sensor), values in sorted(rows.items()):
        if depth >= 80:
            finite = [(v, f, t) for v, f, t in values if math.isfinite(v)]
            times = [t for _, _, t in finite]
            sensors.append({"probe": table[-1], "sensor": sensor, "depth_m": depth / 100,
                                   "median_K": round(statistics.median(v for v, _, _ in finite), 4) if finite else None,
                                   "rows": len(values), "finite_rows": len(finite),
                                   "non_finite_rows": len(values) - len(finite),
                                   "first_utc": min(times).isoformat().replace("+00:00", "Z") if times else None,
                                   "last_utc": max(times).isoformat().replace("+00:00", "Z") if times else None,
                                   "distinct_utc_days": len({t.date() for t in times}),
                                   "flagged_rows": sum(1 for _, f, _ in values if f),
                                   "finite_flagged_rows": sum(1 for _, f, _ in finite if f)})
    return sensors

def main():
    root = pathlib.Path(__file__).resolve().parent
    for case, tables in CASES.items():
        spec = json.loads((root.parent / "cases" / f"{case}.json").read_text())
        start, end = spec["selection"]["window_utc"]
        out = {"case_id": case, "window_utc": [start, end], "min_depth_m": 0.8,
               "statistic": "median over all finite rows in the window, flagged rows included and counted",
               "source": {"url": URL, "tables": {}}, "sensors": []}
        for table in tables:
            data = (pathlib.Path(sys.argv[1]) / f"{table}_depth.tab").read_bytes()
            digest = hashlib.sha256(data).hexdigest()
            if not digest.startswith(HASHES[table]):
                sys.exit(f"{table}: unexpected sha256 {digest}")
            out["source"]["tables"][f"{table}_depth.tab"] = digest
            out["sensors"].extend(reduce_table(data, table, start, end))
        (root / f"{case}-reference.json").write_text(json.dumps(out, indent=1) + "\n")
        print(case, [(s["probe"], s["depth_m"], s["median_K"]) for s in out["sensors"]])

if __name__ == "__main__":
    main()
