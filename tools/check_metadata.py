"""Integration checks for scientific input provenance across both workstreams."""

import gzip
import hashlib
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import build_metadata as metadata
from check_fair import validate_schema


class MetadataIntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.generated = metadata.build()
        cls.inventory = json.loads(cls.generated["data/metadata/inventory.json"])
        cls.records = {row["path"]: row for row in cls.inventory["records"]}
        cls.graph = {row["@id"]: row for row in json.loads(cls.generated["ro-crate-metadata.json"])["@graph"]}
        cls.horizons = "benchmarks/fixtures/horizons/v1/"

    def test_apollo_mapping_and_mesh_keep_native_transformation_lineage(self):
        plan = "data/sites/apollo11/site.json"
        model = "explorer/assets/eagle-landed.glb"
        for path, expected, source in [
            (plan, {"data/sites/apollo11/raw/APOLLO_11.ZIP", "data/sites/apollo11/manifest.json", "tools/import_apollo11_site.py"}, "lroc-apollo11-spatiotemporal"),
            (model, {"data/models/eagle/apollo-lunar-module-original.glb", "data/models/eagle/manifest.json", "tools/prepare_eagle_model.py"}, "nasa-apollo-lunar-module"),
        ]:
            self.assertTrue(expected <= {item["@id"] for item in self.graph[path]["isBasedOn"]})
            self.assertIn(source, self.records[path]["source_ids"])
            self.assertTrue(self.records[path]["coordinate_frame"])
            self.assertTrue(self.records[path]["rights"])
            self.assertTrue(self.records[path]["metadata_gaps"]["observation_time"])
        self.assertIn(plan, {item["@id"] for item in self.graph["data/missions/artifacts.json"]["isBasedOn"]})
        self.assertEqual(self.records[model]["media_type"], "model/gltf-binary")
        self.assertEqual(self.records["data/sites/apollo11/raw/APOLLO_11.ZIP"]["media_type"], "application/zip")

    def test_benchmark_distribution_and_typed_inventory_are_complete(self):
        paths = metadata.files()
        expected = {p for p in paths if p.startswith(("benchmarks/fixtures/", "benchmarks/cases/", "benchmarks/results/"))}
        self.assertTrue(expected)
        self.assertTrue(expected <= self.records.keys())
        self.assertTrue({p for p in paths if p.startswith("benchmarks/")} <= self.graph.keys())
        validate_schema(self.inventory, metadata.read_json("schemas/inventory.schema.json"))
        self.assertIn("artemis-plasma", self.records["benchmarks/references.json"]["source_ids"])

    def test_horizons_raw_records_keep_source_frame_epochs_units_and_flags(self):
        manifest = metadata.read_json(self.horizons + "manifest.json")
        query = metadata.read_json(self.horizons + "query-spec.json")
        expected_units = {("azimuth", "deg"), ("elevation", "deg"), ("angular_diameter", "arcsec"), ("TDB_minus_UTC", "s")}
        for native in manifest["records"]:
            with self.subTest(path=native["path"]):
                row = self.records[native["path"]]
                self.assertEqual(row["sha256"], native["sha256"])
                self.assertIn("horizons", row["source_ids"])
                self.assertEqual(row["retrieved"], native["retrieved_at_utc"])
                self.assertEqual(row["coordinate_frame"], native["metadata"]["center_rotation"])
                self.assertEqual({(v["quantity"], v["unit"]) for v in row["units"]}, expected_units)
                self.assertEqual(row["observation_time"]["kind"], "computed_reference_model")
                self.assertEqual(row["observation_time"]["scale"], "UTC")
                if native["kind"] == "points":
                    self.assertEqual(row["observation_time"]["epochs"], query["point_epochs"])
                else:
                    self.assertEqual(row["observation_time"]["start"], query["eclipse_series"]["start_utc"])
                    self.assertEqual(row["observation_time"]["sample_seconds"], 30)
                    self.assertIs(row["observation_time"]["end_inclusive"], True)
                declaration = next(d for d in row["native_metadata"] if d.get("record", {}).get("id") == native["id"])
                self.assertEqual(declaration["record"], native)
                self.assertTrue(any(d.get("flags", {}).get("fields") == ["solar_presence", "interfering_body_presence"]
                                    for d in row["native_metadata"]))

    def test_query_and_exact_acquisition_code_are_verified_manifest_inputs(self):
        linked = metadata.manifest_records(metadata.files())
        for name in ("query-spec.json", "acquisition-script.py"):
            path = self.horizons + name
            native = next(d for d in linked[path] if d["path"] == self.horizons + "manifest.json")
            self.assertEqual(native["record"]["sha256"], metadata.digest(metadata.ROOT / path))
        raw = self.graph[self.horizons + "points-sun.json"]
        self.assertTrue({self.horizons + p for p in ("manifest.json", "query-spec.json", "acquisition-script.py")} <=
                        {v["@id"] for v in raw["isBasedOn"]})

    def test_iers_is_plain_text_with_bounded_time_convention(self):
        path = "benchmarks/fixtures/time/v1/UTC-TAI.history"
        native = metadata.read_json("benchmarks/fixtures/time/v1/manifest.json")
        row = self.records[path]
        self.assertEqual(row["media_type"], "text/plain")
        self.assertEqual(self.graph[path]["encodingFormat"], "text/plain")
        self.assertEqual(row["retrieved"], native["source"]["retrieved_at_utc"])
        self.assertEqual(row["sha256"], native["source"]["sha256"])
        self.assertEqual(row["observation_time"]["kind"], "time_convention_applicability")
        self.assertEqual(row["observation_time"]["end"], native["scope"]["latest_utc_inclusive"])
        self.assertIn(native["source"]["url"], {v["@id"] for v in self.graph[path]["isBasedOn"]})

    def test_historical_result_has_lineage_without_revalidating_old_source_hashes(self):
        path = "benchmarks/results/2026-12-12-baseline.json"
        report = metadata.read_json(path)
        basis = {v["@id"] for v in self.graph[path]["isBasedOn"]}
        self.assertIn(self.horizons + "manifest.json", basis)
        self.assertIn("benchmarks/fixtures/time/v1/manifest.json", basis)
        history = next(d["record"] for d in self.records[path]["native_metadata"] if d.get("pointer") == "/sha256")
        self.assertEqual(history["source_commit"], report["commit"])
        self.assertEqual(history["input_hashes"], report["sha256"])
        declarations = metadata.manifest_records(metadata.files())
        self.assertFalse(any(d["path"].startswith("benchmarks/results/") for rows in declarations.values() for d in rows))
        for entity in self.graph.values():
            for reference in entity.get("isBasedOn", []):
                self.assertIn(reference["@id"], self.graph)

    def test_noaa_compressed_and_original_checksums_and_coverage_survive(self):
        manifest_path = "data/environment/live/manifest.json"
        manifest = metadata.read_json(manifest_path)
        for native in manifest["inputs"]:
            path = (Path(manifest_path).parent / native["raw_path"]).as_posix()
            row = self.records[path]
            stored = (metadata.ROOT / path).read_bytes()
            original = gzip.decompress(stored)
            self.assertEqual(row["sha256"], native["stored_sha256"])
            self.assertEqual(hashlib.sha256(stored).hexdigest(), native["stored_sha256"])
            self.assertEqual(hashlib.sha256(original).hexdigest(), native["sha256"])
            self.assertEqual(len(original), native["byte_length"])
            declaration = next(d["record"] for d in row["native_metadata"] if d["path"] == manifest_path)
            self.assertEqual(declaration, native)
            self.assertEqual(row["observation_time"]["end_exclusive"], native["coverage"]["end_exclusive"])
            self.assertEqual(row["coordinate_frame"], "GSE" if native["id"] == "mag" else None)

    def test_raw_path_resolves_relative_to_manifest_even_if_root_name_exists(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            manifest = root / "data/live/manifest.json"
            manifest.parent.mkdir(parents=True)
            (root / "raw.json").write_bytes(b"wrong root file")
            (manifest.parent / "raw.json").write_bytes(b"native response")
            declaration = {"raw_path": "raw.json", "sha256": hashlib.sha256(b"native response").hexdigest()}
            manifest.write_text(json.dumps({"inputs": [declaration]}))
            with patch.object(metadata, "ROOT", root):
                linked = metadata.manifest_records(["data/live/manifest.json"])
            self.assertNotIn("raw.json", linked)
            self.assertEqual(linked["data/live/raw.json"][0]["record"], declaration)

    def test_both_independent_horizons_acquisitions_remain_indexed(self):
        manifest_path = "data/validation/horizons-eclipse.json"
        linked = metadata.manifest_records(metadata.files())
        earlier_capture = {p for p, declarations in linked.items() if any(d["path"] == manifest_path for d in declarations)}
        benchmark_capture = {r["path"] for r in metadata.read_json(self.horizons + "manifest.json")["records"]}
        self.assertEqual(len(earlier_capture), 2)
        self.assertEqual(len(benchmark_capture), 4)
        self.assertFalse(earlier_capture & benchmark_capture)
        self.assertTrue(earlier_capture | benchmark_capture <= self.records.keys())


if __name__ == "__main__":
    unittest.main()
