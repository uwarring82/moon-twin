#!/usr/bin/env python3
"""Read the B104 ChaSTE values from Figure 1 of Durga Prasad et al. 2025 (values only).

The figure is not redistributed. To repeat:
  curl -L -o chaste.pdf https://www.nature.com/articles/s43247-025-02114-6.pdf
  pdfimages -f 3 -l 3 chaste.pdf x
  python3 -I read-chaste-fig1.py x-000.ppm OUT.json
Reading rule (frozen in benchmarks/cases/B104.json): every sensor, at 00, 03, ... 21 UTC
wherever its curve exists inside the case window.
"""
import datetime as dt, hashlib, json, sys

data = open(sys.argv[1], "rb").read()
_, size, _, px = data.split(b"\n", 3)
W, H = map(int, size.split())
# Axis calibration from the tick positions: x major ticks every 168.4 px (1 h, 10 h at 150),
# y ticks every 16.5 px (4 K, 400 K at 13).
X10, PX_PER_HOUR, Y400, PX_PER_K = 150.0, 168.4, 13.0, 4.125
# Local time to UTC, from the paper's Methods table: 12:00 LT = 2023-08-28T12:30 UTC.
NOON = dt.datetime(2023, 8, 28, 12, 30, tzinfo=dt.timezone.utc)
HOURS_PER_LT_HOUR = 29.530589
# Depths as labelled in the figure legend, mm.
DEPTH = {"S1": 0, "S2": 6, "S3": 12, "S4": 18, "S5": 24, "S6": 32, "S7": 42, "S8": 59, "S9": 77, "S10": 94}
COLOUR = {"S2": (255, 0, 0), "S4": (255, 0, 255), "S6": (128, 128, 0), "S7": (128, 0, 128),
          "S8": (0, 128, 0), "S9": (255, 128, 0), "S10": (0, 255, 0)}
TOP, BOTTOM, LEFT, RIGHT = 140, 624, 111, 990

def pixel(x, y):
    i = (y * W + x) * 3
    return px[i], px[i + 1], px[i + 2]

def centres(x, wanted):
    """Vertical centres of runs of matching pixels in column x."""
    rows, out = [y for y in range(TOP, BOTTOM) if wanted(pixel(x, y))], []
    for y in rows:
        if out and y == out[-1][-1] + 1:
            out[-1].append(y)
        else:
            out.append([y])
    return [(r[0] + r[-1]) / 2 for r in out if len(r) >= 2]

def near(colour):
    return lambda p: sum((a - b) ** 2 for a, b in zip(p, colour)) < 60 ** 2

curves = {}
for name, colour in COLOUR.items():
    found = {x: centres(x, near(colour)) for x in range(LEFT, RIGHT)}
    curves[name] = {x: c[0] for x, c in found.items() if len(c) == 1}

# The three black curves (S1, S3, S5) do not cross each other: follow each by continuity.
black = {x: centres(x, lambda p: max(p) < 70) for x in range(LEFT, RIGHT)}
start = next(x for x in range(125, RIGHT) if len(black[x]) == 3)
for k, name in enumerate(("S1", "S3", "S5")):
    curve = curves[name] = {start: black[start][k]}
    for direction in (1, -1):
        last_x, last_y, slope, x = start, black[start][k], 0.0, start + direction
        while LEFT <= x < RIGHT:
            expected = last_y + slope * (x - last_x)
            close = [y for y in black[x] if abs(y - expected) <= 4]
            if close:
                y = min(close, key=lambda v: abs(v - expected))
                slope = 0.9 * slope + 0.1 * (y - last_y) / (x - last_x)
                curve[x], last_x, last_y = y, x, y
            x += direction

def read(curve, x, reach=20):
    """Linear interpolation across dash gaps and hidden stretches of at most `reach` px."""
    left = next((i for i in range(int(x), int(x) - reach, -1) if i in curve), None)
    right = next((i for i in range(int(x) + 1, int(x) + reach) if i in curve), None)
    if left is None or right is None:
        return None
    return curve[left] + (curve[right] - curve[left]) * (x - left) / (right - left)

samples, t = [], dt.datetime(2023, 8, 24, tzinfo=dt.timezone.utc)
while t <= dt.datetime(2023, 9, 2, 23, tzinfo=dt.timezone.utc):
    local = 12 + (t - NOON).total_seconds() / 3600 / HOURS_PER_LT_HOUR
    x = X10 + PX_PER_HOUR * (local - 10)
    if LEFT <= x < RIGHT:
        for name in DEPTH:
            y = read(curves[name], x)
            if y is not None:
                samples.append({"utc": t.strftime("%Y-%m-%dT%H:%M:%SZ"), "sensor": name,
                                "depth_m": DEPTH[name] / 1000, "local_time_h": round(local, 3),
                                "temperature_K": round(400 - (y - Y400) / PX_PER_K, 2)})
    t += dt.timedelta(hours=3)

out = {"case_id": "B104",
       "source": {"kind": "paper_figure",
                  "reference": "Durga Prasad et al. 2025, Commun. Earth Environ. 6, 153, doi:10.1038/s43247-025-02114-6, Figure 1; values only"},
       "what_the_values_are": "Temperatures the authors describe as actual in-situ values, after their model-based correction for probe-induced perturbation; not raw sensor data.",
       "reading": {"image_sha256": hashlib.sha256(data).hexdigest(), "uncertainty_K": 0.7,
                   "uncertainty_note": "About two pixels at 4.125 px/K plus axis calibration; the paper states at most 0.5 K for the measurements.",
                   "local_to_utc": "12:00 LT = 2023-08-28T12:30Z, 29.530589 h per local hour"},
       "samples": samples}
open(sys.argv[2], "w").write(json.dumps(out, indent=1) + "\n")
for name in DEPTH:
    mine = [s for s in samples if s["sensor"] == name]
    if mine:
        top = max(mine, key=lambda s: s["temperature_K"])
        print(name, len(mine), mine[0]["temperature_K"], top["temperature_K"], top["local_time_h"], mine[-1]["temperature_K"])
