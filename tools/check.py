"""Check offline source references, binary integrity and reference calculations."""
import csv
from datetime import date
import hashlib
import json
import math
from pathlib import Path
import struct
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import moon


def records(path, delimiter=","):
    with (ROOT / path).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream, delimiter=delimiter))


class FoundationChecks(unittest.TestCase):
    def test_science_sources(self):
        rows = records("data/sources.tsv", "\t")
        ids = {row["id"] for row in rows}
        self.assertEqual(len(ids), len(rows))
        for row in rows:
            self.assertTrue(all(row.values()) and row["url"].startswith("https://"), row)
        body = json.loads((moon.DATA / "body.json").read_text())
        for entry in [*body["parameters"].values(), *body["constraints"]]:
            self.assertIn(entry["source"], ids)
            self.assertTrue(entry["scope"] and entry["unit"])
        self.assertTrue({g["source"] for g in moon.GRIDS.values()} <= ids)

    def test_raster_hashes_and_sizes(self):
        meta = json.loads((moon.DATA / "terrain/grids.json").read_text())
        for item in [*meta["grids"].values(), meta["label"]]:
            data = (moon.DATA / "terrain" / item["file"]).read_bytes()
            self.assertEqual(hashlib.sha256(data).hexdigest(), item["sha256"])
            if "width" in item:
                self.assertEqual(len(data), 2 * item["width"] * item["height"])

    def test_local_registration(self):
        self.assertEqual(moon.local(0, 0)["local_height_m"], 0)
        self.assertAlmostEqual(moon.local(8, -8)["local_height_m"], -0.78)
        self.assertAlmostEqual(moon.local(8, -8, "regional")["local_height_m"], -4.2)
        for east, north in [(-256, 256), (256, -256)]:
            self.assertTrue(math.isfinite(moon.local(east, north)["local_height_m"]))
        with self.assertRaises(ValueError):
            moon.local(257, 0)

    def test_global_registration_and_gravity(self):
        raw = moon.raster("global")
        first_value = struct.unpack_from("<h", raw, 0)[0] * 0.5
        self.assertEqual(moon.surface(89.875, 0.125)["height_above_sphere_m"], first_value)
        first = moon.surface(89.875, 0.125)["height_above_sphere_m"]
        last = moon.surface(89.875, 359.875)["height_above_sphere_m"]
        self.assertEqual(moon.surface(89.875, 0)["height_above_sphere_m"], (first + last) / 2)
        self.assertEqual(moon.surface(-90, -180), moon.surface(-90, 180))
        self.assertAlmostEqual(moon.surface(0.67416, 23.47314)["height_above_sphere_m"], -1921.515, places=2)
        self.assertAlmostEqual(moon.surface(0, 0)["central_gravity_m_s2"], 1.62, delta=0.03)
        with self.assertRaises(ValueError):
            moon.surface(91, 0)

    def test_missions_and_uncertainty(self):
        index = records("data/missions/missions.csv")
        keys = {(r["name"], r["attempt_label"]) for r in index}
        self.assertEqual(len(keys), len(index))
        self.assertIn(("Artemis II", ""), keys)
        sites = records("data/missions/surface-events.csv")
        self.assertEqual(len({r["object"] for r in sites}), len(sites))
        links = [r["classic_space_id"] for r in sites if r["classic_space_id"]]
        self.assertEqual(len(set(links)), 14)
        self.assertEqual(len(links), len(set(links)))
        for site in sites:
            if site["utc_day"]:
                date.fromisoformat(site["utc_day"])
            if site["location_evidence"] == "unknown":
                self.assertEqual((site["latitude_deg"], site["east_longitude_deg"]), ("", ""))
            else:
                self.assertTrue(-90 <= float(site["latitude_deg"]) <= 90)
                self.assertTrue(-180 <= float(site["east_longitude_deg"]) < 180)
        by_id = {r["classic_space_id"]: r for r in sites if r["classic_space_id"]}
        self.assertEqual(by_id["luna-9"]["location_evidence"], "approximate or uncertain")
        self.assertEqual(by_id["apollo-11"]["east_longitude_deg"], "23.47314")
        self.assertEqual(by_id["change-6"]["east_longitude_deg"], "-153.9852")

    def test_environment_observations(self):
        folder = moon.DATA / "environment"
        manifest = json.loads((folder / "observations.json").read_text())
        for name, metadata in manifest.items():
            raw = (folder / name).read_bytes()
            self.assertEqual(hashlib.sha256(raw).hexdigest(), metadata["sha256"])
        wind = json.loads((folder / "solar-wind.json").read_text())
        self.assertEqual([row[0] for row in wind["data"]], [
            "2025-03-14T06:58:00.000Z", "2025-03-14T06:59:00.000Z"])
        for row in wind["data"]:
            for value, field in zip(row[1:], wind["parameters"][1:]):
                self.assertNotEqual(value, float(field["fill"]))
        irradiance = records("data/environment/irradiance-2025-03.csv")
        by_jd = {r["time (Julian Date)"]: r for r in irradiance}
        self.assertEqual(len(by_jd), 31)
        self.assertEqual(float(by_jd["2460749.0"]["tsi_1au (W/m^2)"]), 0.0)

    def test_eclipse_snapshot(self):
        scene = json.loads((moon.DATA / "environment/solar-system.json").read_text())
        bodies = [b["naif_id"] for b in scene["states"]]
        self.assertCountEqual(bodies, [10, 199, 299, 399, 301, 4, 5, 6, 7, 8])
        for b in scene["states"]:
            self.assertEqual(len(b["position_km"]), 3)
            self.assertEqual(len(b["velocity_km_s"]), 3)
            self.assertTrue(all(math.isfinite(x) for x in b["position_km"] + b["velocity_km_s"]))
        env = moon.environment()
        self.assertAlmostEqual(env["moon_to_earth_km"], 401506, delta=2)
        self.assertAlmostEqual(env["earth_sun_separation_from_moon_deg"], 0.316, delta=0.002)
        # From the Moon's centre the apparent terrestrial disk encloses the solar disk.
        earth = math.degrees(math.asin(6371 / env["moon_to_earth_km"]))
        sun = math.degrees(math.asin(695700 / env["moon_to_sun_km"]))
        self.assertLess(env["earth_sun_separation_from_moon_deg"] + sun, earth)


if __name__ == "__main__":
    unittest.main(verbosity=2)
