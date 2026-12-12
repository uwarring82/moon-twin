"""Offline scientific data-ingestion regressions; no network or optional packages."""

import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError, URLError

import fetch_observations as feed


def mag(time="2026-12-12T10:00:00", **changes):
    row = {"time_tag": time, "active": True, "source": "SOLAR1", "bt": 3.0,
           "bx_gse": -2.0, "by_gse": 1.0, "bz_gse": 2.0, "overall_quality": 0}
    return dict(row, **changes)


def wind(time="2026-12-12T10:00:00", **changes):
    row = {"time_tag": time, "active": True, "source": "SOLAR1", "proton_speed": 420.0,
           "proton_density": 4.0, "proton_temperature": 80000.0, "overall_quality": 0}
    return dict(row, **changes)


def products():
    return {"mag": (feed.json_bytes([mag()]), {}), "wind": (feed.json_bytes([wind()]), {})}


class NormalizeTests(unittest.TestCase):
    def test_reverse_order_duplicates_and_source_switch_are_explicit(self):
        rows = [mag("2026-12-12T10:02:00", source="ACE"), mag(), mag(),
                mag("2026-12-12T10:01:00", active=False, source="IMAP")]
        series, counts = feed.normalize_noaa(rows, "mag")
        samples = series[0]["samples"]
        self.assertEqual([s["source"] for s in samples], ["SOLAR1", "ACE"])
        self.assertEqual(samples[0]["time"], "2026-12-12T10:00:00.000Z")
        self.assertEqual(counts["identical_duplicates_removed"], 1)
        self.assertEqual(counts["inactive_rows"], 1)
        self.assertEqual(samples[0]["quality"]["status"], "provisional")

    def test_active_is_not_quality_and_missing_is_not_zero(self):
        rows = [mag(), mag("2026-12-12T10:01:00", bt=None),
                mag("2026-12-12T10:02:00", overall_quality=2)]
        series, _ = feed.normalize_noaa(rows, "mag")
        a, b, c = series[0]["samples"]
        self.assertTrue(feed.usable(a))
        self.assertIsNone(b["value"])
        self.assertEqual(b["quality"]["status"], "missing")
        self.assertFalse(feed.usable(c))
        self.assertEqual(c["quality"]["flags"]["overall_quality"], 2)
        self.assertIsNone(a["uncertainty"])

    def test_no_flag_is_unassessed_and_zero_field_is_real(self):
        row = mag(bt=0)
        del row["overall_quality"]
        series, _ = feed.normalize_noaa([row], "mag")
        self.assertEqual(series[0]["samples"][0]["value"], 0)
        self.assertEqual(series[0]["samples"][0]["quality"]["status"], "unassessed")

    def test_conflicting_duplicates_or_two_primaries_rejected(self):
        for conflict in [mag(bt=4), mag(source="ACE")]:
            with self.assertRaisesRegex(ValueError, "Conflicting"):
                feed.normalize_noaa([mag(), conflict], "mag")

    def test_schema_drift_nonfinite_and_bad_time_rejected(self):
        bad_rows = [mag(time="bad"), mag(bt="3.0"), mag(bt=float("nan")),
                    mag(active="true"), mag(source="")]
        missing = mag()
        del missing["bx_gse"]
        bad_rows.append(missing)
        for row in bad_rows:
            with self.subTest(row=row), self.assertRaises(ValueError):
                feed.normalize_noaa([row], "mag")
        with self.assertRaises(ValueError):
            feed.decode(b'{"measurement": NaN}')

    def test_negative_scalar_is_missing_but_negative_vector_is_valid(self):
        series, _ = feed.normalize_noaa([wind(), wind("2026-12-12T10:01:00", proton_density=-1)], "wind")
        density = next(s for s in series if s["id"] == "proton_density")
        self.assertIsNone(density["samples"][-1]["value"])
        fields, _ = feed.normalize_noaa([mag()], "mag")
        self.assertEqual(fields[1]["samples"][0]["value"][0], -2)

    def test_no_active_or_only_invalid_samples_rejected(self):
        for rows in [[mag(active=False)], [mag(bt=None)], [mag(overall_quality=3)]]:
            with self.assertRaises(ValueError):
                feed.normalize_noaa(rows, "mag")


class SelectionTests(unittest.TestCase):
    def test_now_staleness_uses_observation_not_retrieval_clock(self):
        manifest = feed.noaa_manifest(products(), "2026-12-12T11:00:00Z")
        result = feed.select_sample(manifest, "proton_speed", "2026-12-12T11:00:00Z", "2026-12-12T11:00:00Z")
        self.assertEqual(result["status"], "stale")
        self.assertEqual(result["age_seconds"], 3600)
        result = feed.select_sample(manifest, "proton_speed", "1969-07-21T18:00:00Z")
        self.assertEqual(result["status"], "unavailable")

    def test_replay_does_not_extrapolate_or_turn_samples_into_surface_state(self):
        manifest = feed.artemis_manifest()
        for stamp in ["1969-07-21T18:00:00Z", "2025-03-14T07:00:00Z", "2026-12-12T10:00:00Z"]:
            self.assertEqual(feed.select_sample(manifest, "magnetic_field_magnitude", stamp)["status"], "unavailable")
        selected = feed.select_sample(manifest, "magnetic_field_magnitude", "2025-03-14T06:58:52Z")
        self.assertAlmostEqual(selected["sample"]["value"], 10.94139)
        self.assertEqual(selected["sample"]["quality"]["status"], "good")
        self.assertEqual(selected["sample"]["time"], "2025-03-14T06:58:47.974Z")
        self.assertIsNone(manifest["lunar_surface_estimate"])
        self.assertIsNone(manifest["retrieved_at"])

    def test_hapi_fill_and_flagged_values_are_not_good(self):
        payload = json.loads((feed.ROOT / "data/environment/artemis-p1-field.json").read_text())
        payload["data"][0][2] = -1e30
        payload["data"][1][1] = 4
        spec = [("magnetic_field_magnitude", "thb_fgs_btotalQ", "nT", "nT", None, 10)]
        samples = feed.hapi_series(payload, spec, "field", "ARTEMIS P1")[0]["samples"]
        self.assertIsNone(samples[0]["value"])
        self.assertFalse(feed.usable(samples[1]))
        payload["parameters"][2]["units"] = "T"
        with self.assertRaisesRegex(ValueError, "units changed"):
            feed.hapi_series(payload, spec, "field", "ARTEMIS P1")

    def test_future_and_large_replay_gap_are_not_observations_at_request_time(self):
        manifest = feed.noaa_manifest(products(), "2026-12-12T10:02:00Z")
        result = feed.select_sample(manifest, "proton_speed", "2026-12-12T10:02:00Z", "2026-12-12T09:00:00Z")
        self.assertEqual(result["reason"], "future-sample")
        replay = feed.artemis_manifest()
        replay["series"][0]["samples"] = replay["series"][0]["samples"][:1]
        result = feed.select_sample(replay, "magnetic_field_magnitude", "2025-03-14T06:59:30Z")
        self.assertEqual(result["status"], "unavailable")
        self.assertEqual(result["reason"], "sample-gap")

    def test_flagged_latest_sample_is_not_hidden_by_older_good_value(self):
        raw = products()
        raw["mag"] = (feed.json_bytes([mag(), mag("2026-12-12T10:01:00", overall_quality=2)]), {})
        manifest = feed.noaa_manifest(raw, "2026-12-12T10:02:00Z")
        selected = feed.select_sample(manifest, "magnetic_field_magnitude", "2026-12-12T10:02:00Z")
        self.assertEqual(selected["status"], "unavailable")
        self.assertEqual(selected["sample"]["time"], "2026-12-12T10:01:00.000Z")


class StorageAndNetworkTests(unittest.TestCase):
    def test_failed_fetch_preserves_last_good_and_records_failure(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            first = feed.noaa_manifest(products(), "2026-12-12T10:02:00Z")
            feed.promote(output, first, products())
            before = (output / "manifest.json").read_bytes()
            def unavailable(*args, **kwargs):
                raise TimeoutError("simulated outage")
            with self.assertRaises(TimeoutError):
                feed.fetch_now(output, fetcher=unavailable)
            self.assertEqual(before, (output / "manifest.json").read_bytes())
            status = json.loads((output / "status.json").read_text())
            self.assertEqual(status["status"], "failed")
            self.assertEqual(status["last_success_at"], first["retrieved_at"])
            feed.validate_manifest(first, output)

    def test_partial_failure_cannot_promote_half_a_snapshot(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            calls = []
            def fetcher(url, **kwargs):
                calls.append(url)
                if len(calls) == 1:
                    return products()["mag"]
                raise ValueError("schema drift")
            with self.assertRaises(ValueError):
                feed.fetch_now(output, fetcher=fetcher)
            self.assertFalse((output / "manifest.json").exists())
            self.assertEqual(json.loads((output / "status.json").read_text())["status"], "failed")

    @patch("fetch_observations.utc_now", return_value="2026-12-12T10:02:00Z")
    def test_old_product_cannot_overwrite_a_newer_successful_capture(self, _clock):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            newer = {"mag": (feed.json_bytes([mag("2026-12-12T10:01:00")]), {}),
                     "wind": (feed.json_bytes([wind("2026-12-12T10:01:00")]), {})}
            manifest = feed.noaa_manifest(newer, "2026-12-12T10:02:00Z")
            feed.promote(output, manifest, newer)
            before = (output / "manifest.json").read_bytes()
            with self.assertRaisesRegex(ValueError, "regressed"):
                feed.fetch_now(output, fetcher=lambda url, **kwargs: products()["mag" if "mag_" in url else "wind"])
            self.assertEqual(before, (output / "manifest.json").read_bytes())

    @patch("fetch_observations.utc_now", return_value="2026-12-12T10:20:00Z")
    def test_reachable_but_stale_feed_fails_liveness_and_preserves_last_good(self, _clock):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            manifest = feed.noaa_manifest(products(), "2026-12-12T10:02:00Z")
            feed.promote(output, manifest, products())
            before = (output / "manifest.json").read_bytes()
            with self.assertRaisesRegex(ValueError, "freshness"):
                feed.fetch_now(output, fetcher=lambda url, **kwargs: products()["mag" if "mag_" in url else "wind"])
            self.assertEqual(before, (output / "manifest.json").read_bytes())
            self.assertEqual(json.loads((output / "status.json").read_text())["status"], "failed")
            # Integrity of a frozen scientific capture does not expire with age.
            feed.validate_manifest(manifest, output)

    @patch("fetch_observations.utc_now", return_value="2026-12-12T09:00:00Z")
    def test_future_feed_fails_without_promoting(self, _clock):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            with self.assertRaisesRegex(ValueError, "future"):
                feed.fetch_now(output, fetcher=lambda url, **kwargs: products()["mag" if "mag_" in url else "wind"])
            self.assertFalse((output / "manifest.json").exists())

    def test_content_addressed_evidence_detects_corruption(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            manifest = feed.noaa_manifest(products(), "2026-12-12T10:02:00Z")
            feed.promote(output, manifest, products())
            path = output / manifest["inputs"][0]["raw_path"]
            path.write_bytes(b"corrupt")
            with self.assertRaisesRegex(ValueError, "checksum"):
                feed.validate_manifest(manifest, output)

    def test_retry_is_bounded_and_respects_noaa_minimum_interval(self):
        calls, pauses = [], []
        def offline(request, timeout):
            calls.append(timeout)
            raise URLError("offline")
        with self.assertRaises(URLError):
            feed.fetch_product("https://example.test/observations", opener=offline, sleep=pauses.append)
        self.assertEqual(calls, [15, 15])
        self.assertEqual(pauses, [60])
        calls.clear()
        def gone(request, timeout):
            calls.append(timeout)
            raise HTTPError(request.full_url, 404, "removed", {}, None)
        with self.assertRaises(HTTPError):
            feed.fetch_product("https://example.test/observations", opener=gone, sleep=pauses.append)
        self.assertEqual(len(calls), 1)

    def test_response_size_is_bounded(self):
        class Response(io.BytesIO):
            headers = {}
        with self.assertRaisesRegex(ValueError, "size limit"):
            feed.fetch_product("https://example.test/observations", max_bytes=8,
                               opener=lambda *a, **k: Response(b"[123456789012345]"))


if __name__ == "__main__":
    unittest.main()
