"""Offline provenance, coordinate-registration and import checks for Apollo 11."""

import io
import json
import math
from pathlib import Path
import struct
import unittest
import zipfile

import import_apollo11_site as site


class ApolloSiteChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = json.loads((site.DIRECTORY / "manifest.json").read_text())
        cls.archive_bytes = (site.DIRECTORY / "raw/APOLLO_11.ZIP").read_bytes()
        cls.output_bytes = (site.DIRECTORY / "site.json").read_bytes()
        cls.plan = json.loads(cls.output_bytes)

    def test_pinned_archive_and_every_member(self):
        manifest = self.manifest
        archive_record = manifest["files"][0]
        self.assertEqual(len(self.archive_bytes), archive_record["bytes"])
        self.assertEqual(site.sha256(self.archive_bytes), archive_record["sha256"])
        with zipfile.ZipFile(io.BytesIO(self.archive_bytes)) as archive:
            self.assertEqual(set(archive.namelist()), {r["name"] for r in manifest["archive_members"]})
            for row in manifest["archive_members"]:
                blob = archive.read(row["name"])
                self.assertEqual(len(blob), row["bytes"], row["name"])
                self.assertEqual(site.sha256(blob), row["sha256"], row["name"])
            for row in manifest["files"][1:]:
                blob = (site.DIRECTORY / row["raw_path"]).read_bytes()
                self.assertEqual(blob, archive.read(row["archive_member"]))
                self.assertEqual(site.sha256(blob), row["sha256"])

    def test_normalization_reproduces_bytes(self):
        actual = site.encode(site.normalize(self.archive_bytes, self.manifest))
        self.assertEqual(actual, self.output_bytes)

    def test_source_geometry_inventory_is_complete(self):
        self.assertEqual(len(self.plan["equipment"]), 8)
        self.assertEqual({t["astronaut"]: len(t["segments"]) for t in self.plan["traverses"]},
                         {"CDR": 235, "LMP": 218})
        self.assertEqual(len(self.plan["photo_stations"]), 86)
        self.assertEqual(len({p["id"] for p in self.plan["photo_stations"]}), 86)
        self.assertEqual({a["id"] for a in self.plan["equipment"]},
                         {"flag", "swc", "tv-camera", "lrrr", "lrrr-cover", "psep", "lm-descent-stage", "mesa"})

    def test_lunar_projection_and_existing_station_comparison(self):
        # Analytic independent check of the PRJ's equidistant-cylinder convention:
        # x = R cos(1 deg) (lambda - 180 deg), y = R phi, all angles in radians.
        reg = self.plan["registration"]
        x, y = reg["source_lm_xy_m"]
        self.assertAlmostEqual(reg["source_lm_longitude_east_deg"],
                               180 + x * 180 / (math.pi * 1737400 * math.cos(math.pi / 180)), places=12)
        self.assertAlmostEqual(reg["source_lm_latitude_deg"], y * 180 / (math.pi * 1737400), places=12)
        self.assertEqual(site.project(180, 0), [0, 0])
        # The published rounded LM station differs by about half a metre. This
        # is a numeric consistency check, explicitly not a measured uncertainty.
        dx, dy = reg["source_lm_minus_scene_station_projected_m"]
        self.assertAlmostEqual(dx, 0.4916125563904643, places=7)
        self.assertAlmostEqual(dy, 0.04397435151258833, places=7)
        self.assertEqual(reg["scene_translation_from_station_projected_m"], [-dx, -dy])
        self.assertAlmostEqual(reg["source_lm_minus_scene_station_distance_m"], math.hypot(dx, dy), places=12)
        self.assertFalse(reg["absolute_registration_validated"])

    def test_equipment_offsets_and_north_south_sign(self):
        origin = self.plan["registration"]["source_lm_xy_m"]
        by_id = {row["id"]: row for row in self.plan["equipment"]}
        self.assertEqual(by_id["lm-descent-stage"]["source_xy_m"], origin)
        self.assertEqual(by_id["lm-descent-stage"]["scene_horizontal_xz_m"], [0, 0])
        self.assertLess(by_id["tv-camera"]["east_m"], 0)
        self.assertGreater(by_id["tv-camera"]["north_m"], 0)
        self.assertLess(by_id["lrrr"]["north_m"], -20)
        for row in self.plan["equipment"]:
            self.assertLessEqual(abs(row["east_m"] - (row["source_xy_m"][0] - origin[0])), 0.000501)
            self.assertLessEqual(abs(row["north_m"] - (row["source_xy_m"][1] - origin[1])), 0.000501)
            self.assertEqual(row["scene_horizontal_xz_m"], [row["east_m"], -row["north_m"]])
            self.assertIsNone(row["position_covariance_m2"])

    def test_all_route_vertices_preserved_without_segment_joining(self):
        origin = self.plan["registration"]["source_lm_xy_m"]
        counts = {}
        for traverse in self.plan["traverses"]:
            seen, total = set(), 0
            for segment in traverse["segments"]:
                key = (segment["source_record_number"], segment["source_part_number"])
                self.assertNotIn(key, seen)
                seen.add(key)
                self.assertEqual(len(segment["source_xy_m"]), len(segment["east_north_m"]))
                self.assertGreaterEqual(len(segment["east_north_m"]), 2)
                for source_xy, local in zip(segment["source_xy_m"], segment["east_north_m"]):
                    for index in range(2):
                        self.assertTrue(math.isfinite(local[index]))
                        self.assertLessEqual(abs(local[index] - source_xy[index] + origin[index]), 0.000501)
                total += len(segment["east_north_m"])
            counts[traverse["astronaut"]] = total
        self.assertEqual(counts, {"CDR": 644, "LMP": 456})

    def test_missing_height_and_covariance_are_not_zero(self):
        self.assertIsNone(self.plan["coordinate_system"]["height_m"])
        self.assertIsNone(self.plan["uncertainty"]["position_covariance_m2"])
        self.assertTrue(self.plan["uncertainty"]["reason"])
        self.assertEqual(self.plan["uncertainty"]["status"], "mapped-reconstruction")
        for photo in self.plan["photo_stations"]:
            self.assertIsNone(photo["position_covariance_m2"])
            self.assertEqual(photo["get"], photo["source_record"]["G_E_Time"])

    def test_changed_archive_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "SHA-256"):
            site.normalize(self.archive_bytes + b"changed", self.manifest)

    def test_deleted_dbf_row_cannot_shift_correspondence(self):
        with zipfile.ZipFile(io.BytesIO(self.archive_bytes)) as archive:
            blob = bytearray(archive.read("APOLLO_11_EQUIPMENT.DBF"))
        start = struct.unpack_from("<H", blob, 8)[0]
        blob[start] = ord("*")
        with self.assertRaisesRegex(ValueError, "Deleted"):
            site.read_dbf(blob)

    def test_truncated_and_null_geometries_are_rejected(self):
        with zipfile.ZipFile(io.BytesIO(self.archive_bytes)) as archive:
            blob = archive.read("APOLLO_11_EQUIPMENT.SHP")
        with self.assertRaisesRegex(ValueError, "length"):
            site.read_shp(blob[:-8])
        null_blob = bytearray(blob)
        struct.pack_into("<I", null_blob, 108, 0)
        with self.assertRaisesRegex(ValueError, "Null"):
            site.read_shp(null_blob)


if __name__ == "__main__":
    unittest.main()
