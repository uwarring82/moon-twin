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
        cls.photographs = "benchmarks/fixtures/apollo11-photographs/v1/"

    def test_curated_sources_survive_without_local_reproduction_citations(self):
        sources = json.loads(self.generated["data/metadata/sources.json"])
        urls = {row["url"] for row in sources["records"]}
        self.assertTrue({metadata.normalize_url(row["url"]) for row in metadata.read_tsv("data/sources.tsv")} <= urls)
        self.assertFalse(any(url.startswith("http://127.0.0.1:") for url in urls))
        self.assertIn("https://ssd.jpl.nasa.gov/api/horizons.api", urls)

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

    def test_reflector_correspondence_receipt_keeps_historical_instead_of_current_model_lineage(self):
        path = "data/models/apollo11-equipment/lrrr-v1-correspondence.json"
        receipt = metadata.read_json(path)
        row = self.records[path]
        history = next(d["record"] for d in row["native_metadata"] if d.get("path") == path)
        self.assertEqual(history, receipt)
        self.assertEqual(history["correspondence_commit"], "fb883a534f903869f113ea57c20d6b01b0338e4c")
        self.assertEqual(history["preserved_output"]["source_commit"], "c5d05b14a3c221d5082608fa5e6e17346934b37f")
        self.assertEqual({v["@id"] for v in self.graph[path]["isBasedOn"]},
                         {receipt["preserved_output"]["retained_result_path"]})
        self.assertFalse(any(d["path"] == "data/models/apollo11-equipment/manifest.json" for d in row["native_metadata"]))
        self.assertIsNone(row["observation_time"])
        self.assertIsNone(row["coordinate_frame"])
        self.assertIn("not a lunar observation epoch", row["metadata_gaps"]["observation_time"])

        # Changing or removing today's model must not alter historical lineage.
        # Fail if the special case reaches for any other current metadata file.
        isolated = {"source_ids": [], "native_metadata": [], "metadata_gaps": {}}
        def historical_only(requested):
            self.assertEqual(requested, path, "historical receipt must not read the current equipment manifest")
            return receipt
        with patch.object(metadata, "read_json", side_effect=historical_only):
            metadata.apollo_product_metadata(isolated, path, {})
        self.assertEqual(isolated["native_metadata"], row["native_metadata"])

    def test_native_apollo_photographs_keep_dimensions_rights_and_unknown_exposure(self):
        manifest_path = self.photographs + "manifest.json"
        manifest = metadata.read_json(manifest_path)
        photo_source_ids = {"a11-photo-5950-jsc", "a11-photo-5952-jsc"}
        for native in manifest["images"]:
            path = self.photographs + native["path"]
            with self.subTest(path=path):
                row = self.records[path]
                self.assertEqual(row["sha256"], native["sha256"])
                self.assertEqual(row["size_bytes"], native["bytes"])
                self.assertEqual(row["media_type"], "image/jpeg")
                self.assertEqual(self.graph[path]["encodingFormat"], "image/jpeg")
                self.assertTrue(set(native["source_ids"]) <= set(row["source_ids"]))
                self.assertEqual(photo_source_ids & set(row["source_ids"]),
                                 photo_source_ids & set(native["source_ids"]))
                self.assertEqual(row["retrieved"], native["retrieved_on"])
                self.assertIsNone(row["observation_time"])
                self.assertEqual(row["metadata_gaps"]["observation_time"], native["acquisition"]["missing_reason"])
                self.assertEqual(row["coordinate_frame"], manifest["pixel_coordinates"]["coordinate_frame"])
                self.assertEqual(row["units"], [{"quantity": "image_position", "unit": "px"}])
                self.assertEqual(row["rights"]["terms"], manifest["rights"]["status"])
                self.assertEqual(row["rights"]["reference"], manifest["rights"]["terms_url"])
                self.assertEqual(row["rights"]["credit"], manifest["rights"]["required_credit"])
                self.assertEqual(self.graph[path]["usageInfo"], row["rights"]["terms"])
                self.assertEqual(self.graph[path]["license"]["@id"], row["rights"]["reference"])
                retained = next(d["record"] for d in row["native_metadata"]
                                if d.get("record", {}).get("id") == native["id"])
                self.assertEqual(retained, native)
                self.assertEqual((retained["width_px"], retained["height_px"]), (4400, 4600))
                for key in ("exposure_epoch_utc", "exposure_time_uncertainty_s", "scan_creation_epoch_utc"):
                    self.assertIsNone(retained["acquisition"][key])
                for key in ("camera_calibration", "principal_point_px", "distortion_coefficients", "camera_pose"):
                    self.assertIsNone(retained["camera"][key])
                self.assertEqual(retained["scan"]["transform_applied_by_moon_twin"], "none")
                self.assertTrue({manifest_path, self.photographs + "metadata/frame-index-rows.json"} <=
                                {v["@id"] for v in self.graph[path]["isBasedOn"]})
        document = manifest["documents"][0]
        document_path = self.photographs + document["path"]
        self.assertEqual(self.records[document_path]["media_type"], "application/pdf")
        self.assertEqual(self.graph[document_path]["encodingFormat"], "application/pdf")
        self.assertIn(document["source_id"], self.records[document_path]["source_ids"])
        self.assertFalse(photo_source_ids & set(self.records[document_path]["source_ids"]))
        self.assertIsNone(self.records[document_path]["observation_time"])

    def test_photographic_case_and_annotations_preserve_pixel_units_roles_and_lineage(self):
        case_path = "benchmarks/cases/B008.json"
        annotation_path = self.photographs + "annotations.json"
        case = metadata.read_json(case_path)
        annotations = metadata.read_json(annotation_path)
        for path, content in ((case_path, case), (annotation_path, annotations)):
            retained = next(d["record"] for d in self.records[path]["native_metadata"]
                            if d["path"] == path and d.get("pointer") == "/")
            self.assertEqual(retained, content)
            self.assertIsNone(self.records[path]["observation_time"])
            self.assertTrue(self.records[path]["metadata_gaps"]["observation_time"])
        self.assertEqual({(v["quantity"], v["unit"]) for v in self.records[case_path]["units"]},
                         {("reprojection_residual", "px"), ("residual_per_projected_panel_diagonal", "1")})
        self.assertEqual(self.records[annotation_path]["units"],
                         [{"quantity": "manually_annotated_image_position", "unit": "px"}])
        self.assertEqual(self.records[case_path]["coordinate_frame"], self.records[annotation_path]["coordinate_frame"])
        self.assertIn(case["manifest"], {v["@id"] for v in self.graph[case_path]["isBasedOn"]})
        self.assertTrue({case_path, case["manifest"], self.photographs + "raw/AS11-40-5952.JPG"} <=
                        {v["@id"] for v in self.graph[annotation_path]["isBasedOn"]})
        self.assertIsNone(case["criteria"]["tolerance_px"])
        self.assertEqual(case["criteria"]["physical_accuracy_status"], "indeterminate")
        self.assertEqual(annotations["protocol_checkpoint"]["revision"], case["protocol_revision"])
        self.assertTrue(all(point["picking_uncertainty_px"] is None for point in annotations["points"]))
        self.assertTrue(any(point["image_px"] is None for point in annotations["points"]))

    def test_photographic_result_preserves_executed_hashes_as_historical_provenance(self):
        path = "benchmarks/results/2026-12-12-apollo11-photo.json"
        if path not in self.records:
            self.skipTest("Photographic report has not yet been retained.")
        report = metadata.read_json(path)
        history = next(d["record"] for d in self.records[path]["native_metadata"] if d.get("pointer") == "/sha256")
        self.assertEqual(history["source_commit"], report["commit"])
        self.assertEqual(history["dirty"], report["dirty"])
        self.assertEqual(history["generated_at_utc"], report["generated_at_utc"])
        self.assertEqual(history["input_hashes"], report["sha256"])
        self.assertEqual(history["comparison_kind"], report["comparison_kind"])
        self.assertTrue({"benchmarks/cases/B008.json", self.photographs + "annotations.json"} <= report["sha256"].keys())
        self.assertIn(self.photographs + "manifest.json", {v["@id"] for v in self.graph[path]["isBasedOn"]})
        declarations = metadata.manifest_records(metadata.files())
        self.assertFalse(any(d["path"] == path for rows in declarations.values() for d in rows))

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


class SourceCitationTests(unittest.TestCase):
    def test_local_reproduction_hosts_are_excluded_but_remote_paths_and_queries_survive(self):
        local = [
            "http://127.0.0.1:8000/surface.html",
            "https://127.10.20.30:8750/moon-twin/",
            "http://localhost:8000/",
            "http://LOCALHOST.:8000/",
            "http://preview.localhost:8000/",
            "http://[::1]:8000/",
            "http://[0:0:0:0:0:0:0:1]:8000/",
            "http://[::ffff:127.0.0.1]:8000/",
        ]
        remote = [
            "https://ssd.jpl.nasa.gov/api/horizons.api",
            "https://example.org/reference?example=http://127.0.0.1:8000/",
            "https://localhost.example.org/reference",
            "https://127.0.0.1.example.org/reference",
            "https://example.org/localhost",
            "https://192.0.2.1/reference",
            "https://[2001:db8::1]/reference",
        ]
        prose = "\n".join(f"[Reference]({url})" for url in local + remote)
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "README.md").write_text(prose, encoding="utf-8")
            with patch.object(metadata, "ROOT", root):
                sources, ids = metadata.source_export(["README.md"], [], [])
        self.assertEqual({row["url"] for row in sources["records"]}, set(remote))
        self.assertEqual(len(sources["inputs"]), 1)
        self.assertEqual(sources["inputs"][0]["path"], "README.md")
        self.assertEqual(metadata.source_ids_for(prose, ids), sorted(ids.values()))
        for row in sources["records"]:
            self.assertEqual(len(row["occurrences"]), 1)
            self.assertEqual(row["occurrences"][0]["path"], "README.md")


if __name__ == "__main__":
    unittest.main()
