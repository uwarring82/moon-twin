"""Check offline source references, binary integrity and reference calculations."""
import csv
from datetime import date
from html.parser import HTMLParser
from urllib.parse import urlsplit
import gzip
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
import lunar_weather
from build_weather_demo import replay


def records(path, delimiter=","):
    with (ROOT / path).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream, delimiter=delimiter))


class PageLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.targets = []

    def handle_starttag(self, tag, attributes):
        attributes = dict(attributes)
        if "id" in attributes:
            self.ids.append(attributes["id"])
        link_attr = {"a": "href", "img": "src"}.get(tag)
        target = attributes.get(link_attr)
        if target:
            self.targets.append(urlsplit(target))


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

    def test_verification_register_links(self):
        register = ROOT / "docs/assumptions.html"
        page = PageLinks()
        page.feed(register.read_text(encoding="utf-8"))
        self.assertEqual(len(page.ids), len(set(page.ids)))
        for ref in page.targets:
            if ref.scheme:
                self.assertEqual(ref.scheme, "https")
            elif ref.path:
                self.assertTrue((register.parent / ref.path).is_file(), ref.path)
            elif ref.fragment:
                self.assertIn(ref.fragment, page.ids)
        for entry in ("surface.html", "atlas.html"):
            links = PageLinks()
            links.feed((ROOT / entry).read_text(encoding="utf-8"))
            refs = [ref for ref in links.targets if ref.path == "docs/assumptions.html"]
            self.assertTrue(refs, entry)
            for ref in refs:
                if ref.fragment:
                    self.assertIn(ref.fragment, page.ids)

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
        source_ids = {row["id"] for row in records("data/sources.tsv", "\t")}
        for name, metadata in manifest.items():
            self.assertIn(metadata["source_id"], source_ids)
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

    def test_crust_field(self):
        folder = moon.DATA / "environment"
        path = folder / "crust-30km.tab.gz"
        manifest = json.loads((folder / "observations.json").read_text())
        data = gzip.decompress(path.read_bytes())
        self.assertEqual(hashlib.sha256(data).hexdigest(), manifest[path.name]["uncompressed_sha256"])
        self.assertEqual(len(data), 521 + 540 * 261 * 64)
        reiner = moon.crust_field(7.5, 301.33)
        self.assertAlmostEqual(reiner["magnitude_nT"], 7.5435)
        self.assertEqual(reiner["radial_east_north_nT"], [2.657, -1.398, -5.4788])
        self.assertEqual(moon.crust_field(.67416, 23.47314)["magnitude_nT"], 1.0768)
        self.assertEqual(reiner, moon.crust_field(7.5, -58.67))
        self.assertIsNone(moon.crust_field(-65, 0)["magnitude_nT"])
        self.assertEqual(moon.crust_field(65, 359.8), moon.crust_field(65, 0))
        with self.assertRaises(ValueError):
            moon.crust_field(65.1, 0)

    def test_spacecraft_samples(self):
        folder = moon.DATA / "environment"
        field = json.loads((folder / "artemis-p1-field.json").read_text())["data"]
        pos = json.loads((folder / "artemis-p1-position.json").read_text())["data"]
        self.assertEqual(len(field), 28)
        self.assertEqual(pos[0][1], [-62.22, 2.71, 0.53])
        self.assertTrue(all(quality == 0 for t, quality, mag, vec in field))
        self.assertAlmostEqual(min(row[2] for row in field), 10.93409)
        for t, quality, magnitude, vector in field:
            self.assertTrue(math.isclose(magnitude, math.hypot(*vector), abs_tol=0.005))
        argon = records("data/environment/nms_ar_36077_20131122_081916.csv")
        self.assertEqual(len(argon), 460)
        self.assertEqual(float(argon[0]["Ar Abundance (/cc)"]), 10.7)
        self.assertEqual(float(argon[0]["STD (/cc)"]), 17.5)

    def test_argon_conservation_and_warming(self):
        for minutes in (0, 0.17, 30, 120):
            for warm in (True, False):
                for flux in (0, lunar_weather.OUTGAS_FLUX):
                    a = lunar_weather.simulate(moon.BODY, minutes, warming=warm, flux=flux)["argon40"]
                    stores = [a[k] for k in ("adsorbed_atoms_m2", "gas_column_atoms_m2", "removed_atoms_m2")]
                    self.assertGreaterEqual(min(stores), 0)
                    self.assertTrue(math.isclose(sum(stores), a["initial_adsorbed_atoms_m2"]
                                                 + a["fresh_supply_atoms_m2"], rel_tol=1e-12))
        warm = lunar_weather.gas_budget(1800, True, 0)["gas_column_atoms_m2"]
        cold = lunar_weather.gas_budget(1800, False, 0)["gas_column_atoms_m2"]
        self.assertGreater(warm, 4 * cold)
        fine = lunar_weather.gas_budget(1800, True, 0, step_s=2.5)["gas_column_atoms_m2"]
        self.assertTrue(math.isclose(warm, fine, rel_tol=0.001))

    def test_dust_lag_and_orbit(self):
        gravity = moon.BODY["surface_gravity"]["value"]
        initial = lunar_weather.ejecta(0, gravity, 5)
        self.assertEqual(initial["airborne_grains_m2"], 0)
        baseline = lunar_weather.ejecta(1800, gravity, 1)
        end = lunar_weather.ejecta(1800, gravity, 5)
        later = lunar_weather.ejecta(1925, gravity, 5)
        self.assertEqual(end["incoming_impact_flux_m2_s"], baseline["incoming_impact_flux_m2_s"])
        self.assertAlmostEqual(end["airborne_grains_m2"], 5 * baseline["airborne_grains_m2"])
        self.assertAlmostEqual(later["airborne_grains_m2"], baseline["airborne_grains_m2"])
        self.assertAlmostEqual(end["reimpacted_grains_m2"] + end["airborne_grains_m2"], end["emitted_grains_m2"])
        gm, radius = (moon.BODY[k]["value"] for k in ("gm", "mean_radius"))
        orbit = lunar_weather.orbital_fragment(0, gm, radius)
        closed = lunar_weather.orbital_fragment(orbit["period_s"], gm, radius)
        self.assertLess(math.dist(orbit["position_in_orbit_plane_m"], closed["position_in_orbit_plane_m"]), 1e-7)
        quarter = lunar_weather.orbital_fragment(orbit["period_s"] / 4, gm, radius)
        self.assertAlmostEqual(math.hypot(*quarter["position_in_orbit_plane_m"]), radius + 100000)

    def test_weather_replay_and_bounds(self):
        self.assertEqual(replay(), (moon.DATA / "environment/weather-demo.js").read_text())
        for options in ({"minutes": -0.01}, {"minutes": 121}, {"minutes": math.nan},
                        {"flux": -1}, {"shower_factor": 0.3}, {"shower_factor": math.inf}):
            with self.assertRaises(ValueError):
                lunar_weather.simulate(moon.BODY, **options)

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
