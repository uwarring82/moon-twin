"""Rebuild the reference Solar System state from JPL Horizons (network required)."""

import argparse
import csv
from datetime import datetime
import json
from pathlib import Path
import re
from urllib.parse import urlencode
from urllib.request import urlopen

API = "https://ssd.jpl.nasa.gov/api/horizons.api"
# Planet-system barycentres keep the outer planets independent of satellite kernels.
TARGETS = (10, 199, 299, 399, 301, 4, 5, 6, 7, 8)
EPOCH = "2025-03-14 07:00:00"
JD = 2451545 + (datetime.fromisoformat(EPOCH) - datetime(2000, 1, 1, 12)).total_seconds() / 86400
OUTPUT = Path(__file__).resolve().parents[1] / "data/environment/solar-system.json"


def request_state(body):
    params = {
        "format": "json", "COMMAND": f"'{body}'", "CENTER": "'500@0'",
        "MAKE_EPHEM": "'YES'", "OBJ_DATA": "'NO'", "EPHEM_TYPE": "'VECTORS'",
        "TLIST": f"'{JD:.9f}'", "TIME_TYPE": "'TDB'", "REF_SYSTEM": "'ICRF'",
        "REF_PLANE": "'FRAME'", "VEC_CORR": "'NONE'", "OUT_UNITS": "'KM-S'",
        "VEC_TABLE": "'2'", "CSV_FORMAT": "'YES'",
    }
    url = API + "?" + urlencode(params)
    with urlopen(url, timeout=60) as response:
        payload = json.load(response)
    if "error" in payload:
        raise ValueError(payload["error"])
    result = payload["result"]
    target = re.search(r"Target body name:\s*(.*?)\s*\((\d+)\)\s*\{source:\s*([^}]+)}", result)
    if target is None or int(target[2]) != body:
        raise ValueError(f"Unexpected target in Horizons response for {body}")
    records = result.split("$$SOE", 1)[1].split("$$EOE", 1)[0].strip().splitlines()
    if len(records) != 1:
        raise ValueError("Expected exactly one epoch")
    row = next(csv.reader(records))
    if abs(float(row[0]) - JD) > 1e-8:
        raise ValueError("Epoch mismatch")
    values = [float(v) for v in row[2:8]]
    return {"naif_id": body, "name": target[1], "ephemeris": target[3].strip(),
            "position_km": values[:3], "velocity_km_s": values[3:], "request": url}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=OUTPUT)
    args = parser.parse_args()
    states = []
    for body in TARGETS:
        states.append(request_state(body))
    snapshot = {"source_id": "horizons", "epoch_tdb": EPOCH, "jd_tdb": JD,
                "origin": "Solar System barycentre (0)", "axes": "ICRF equatorial",
                "correction": "geometric", "states": states}
    args.out.write_text(json.dumps(snapshot, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
