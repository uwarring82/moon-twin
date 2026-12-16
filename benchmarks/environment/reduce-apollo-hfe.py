#!/usr/bin/env python3
"""Reduce the PDS Apollo heat-flow depth tables to the B102/B103 reference values.

Usage: python3 -I benchmarks/environment/reduce-apollo-hfe.py DIR_WITH_TABS
The raw tables are not committed; get them from the URL below. Their sha256 must match.
Selection rule is the frozen one in benchmarks/cases/B102.json and B103.json.
"""
import csv, hashlib, json, pathlib, statistics, sys

URL = "https://pds-geosciences.wustl.edu/lunar/urn-nasa-pds-a15_17_hfe_concatenated/data/depth/"
HASHES = {"a15p1": "06dac4dae6fa", "a15p2": "fd4d5a3bd6a3", "a17p1": "44255d077924", "a17p2": "589cbe6dfbb6"}
CASES = {"B102": ("a15p1", "a15p2"), "B103": ("a17p1", "a17p2")}
root = pathlib.Path(__file__).resolve().parent
for case, tables in CASES.items():
    spec = json.loads((root.parent / "cases" / f"{case}.json").read_text())
    start, end = spec["selection"]["window_utc"]
    out = {"case_id": case, "window_utc": [start, end], "min_depth_m": 0.8,
           "statistic": "median over all rows in the window, flagged rows included and counted",
           "source": {"url": URL, "tables": {}}, "sensors": []}
    for table in tables:
        data = (pathlib.Path(sys.argv[1]) / f"{table}_depth.tab").read_bytes()
        digest = hashlib.sha256(data).hexdigest()
        if not digest.startswith(HASHES[table]):
            sys.exit(f"{table}: unexpected sha256 {digest}")
        out["source"]["tables"][f"{table}_depth.tab"] = digest
        rows = {}
        for row in csv.DictReader(data.decode("ascii").splitlines()):
            if start[:19] <= row["Time"][:19] <= end[:19]:
                rows.setdefault((int(row["depth"]), row["sensor"]), []).append((float(row["T"]), int(row["flags"])))
        for (depth, sensor), values in sorted(rows.items()):
            if depth >= 80:
                out["sensors"].append({"probe": table[-1], "sensor": sensor, "depth_m": depth / 100,
                                       "median_K": round(statistics.median(v for v, _ in values), 4),
                                       "rows": len(values), "flagged_rows": sum(1 for _, f in values if f)})
    (root / f"{case}-reference.json").write_text(json.dumps(out, indent=1) + "\n")
    print(case, [(s["probe"], s["depth_m"], s["median_K"]) for s in out["sensors"]])
