"""Reproduce the Apollo 11 plan from pinned LROC shapefiles, using stdlib only.

This is lunar projected JSON, deliberately not WGS84 GeoJSON. The native ZIP
is retained byte-for-byte; only the declared layers are read. No missing
coordinates, covariance, elevations, or deployment times are invented.
"""

import argparse
import hashlib
import io
import json
import math
from pathlib import Path
import re
import struct
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DIRECTORY = ROOT / "data/sites/apollo11"
RADIUS_M = 1737400.0
STANDARD_PARALLEL_DEG = 1.0
CENTRAL_MERIDIAN_DEG = 180.0
EQUIPMENT_LAYER = "APOLLO_11_EQUIPMENT"
STATION_LAYER = "APOLLO_11_STATIONS"
TRAVERSE_LAYERS = {
    "CDR": ("Neil Armstrong", "APOLLO_11-1_CDR_PATHS", "APOLLO_11-1_CDR_PTS"),
    "LMP": ("Buzz Aldrin", "APOLLO_11-1_LMP_PATHS", "APOLLO_11-1_LMP_PTS"),
}
PHOTO_LAYERS = {"Hasselblad": "APOLLO_11-1_HBLADS", "ALSCC": "APOLLO_11-1_ALSCC"}


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def finite_xy(point):
    if len(point) != 2 or not all(math.isfinite(value) for value in point):
        raise ValueError("Invalid or non-finite source coordinate")
    return list(point)


def read_dbf(data):
    """Strict reader for the C/N fields in the pinned DBF tables."""
    if len(data) < 33 or data[0] != 3:
        raise ValueError("Unsupported or truncated DBF header")
    count, header_length, record_length = struct.unpack_from("<IHH", data, 4)
    if header_length < 33 or (header_length - 33) % 32:
        raise ValueError("Malformed DBF field table")
    if len(data) < header_length + count * record_length:
        raise ValueError("Truncated DBF records")
    if data[header_length - 1] != 13:
        raise ValueError("Missing DBF field terminator")
    fields = []
    for offset in range(32, header_length - 1, 32):
        field = data[offset:offset + 32]
        name = field[:11].split(b"\0", 1)[0].decode("ascii")
        kind, length, decimals = chr(field[11]), field[16], field[17]
        if kind not in {"C", "N"} or not length or not name:
            raise ValueError("Unsupported DBF field")
        fields.append((name, kind, length, decimals))
    if 1 + sum(field[2] for field in fields) != record_length:
        raise ValueError("DBF record width disagrees with fields")
    rows = []
    for number in range(count):
        start = header_length + number * record_length
        if data[start] != 32:
            raise ValueError("Deleted/invalid DBF record; cannot silently shift geometry")
        offset, row = start + 1, {}
        for name, kind, length, decimals in fields:
            # The delivered C/N fields are ASCII. Reject encoding drift rather
            # than guessing a code page and changing source labels silently.
            value = data[offset:offset + length].decode("ascii").strip()
            offset += length
            if kind == "N" and value:
                value = float(value) if decimals else int(value)
                if not math.isfinite(value):
                    raise ValueError("Non-finite DBF number")
            row[name] = value
        rows.append(row)
    return rows


def read_shp(data):
    """Read Point and PolyLine records, preserving each source part."""
    if len(data) < 100 or struct.unpack_from(">I", data)[0] != 9994:
        raise ValueError("Invalid SHP header")
    if struct.unpack_from(">I", data, 24)[0] * 2 != len(data):
        raise ValueError("SHP declared length disagrees with file")
    if struct.unpack_from("<I", data, 28)[0] != 1000:
        raise ValueError("Unsupported SHP version")
    declared_kind = struct.unpack_from("<I", data, 32)[0]
    if declared_kind not in {1, 3}:
        raise ValueError("Unsupported SHP geometry")
    geometries, offset = [], 100
    while offset < len(data):
        if offset + 8 > len(data):
            raise ValueError("Truncated SHP record header")
        number, word_count = struct.unpack_from(">II", data, offset)
        offset += 8
        end = offset + word_count * 2
        if number != len(geometries) + 1 or end > len(data) or end - offset < 4:
            raise ValueError("Invalid SHP record number or size")
        record = data[offset:end]
        offset = end
        kind = struct.unpack_from("<I", record)[0]
        if kind != declared_kind:
            raise ValueError("Null/mixed SHP geometry is not supported")
        if kind == 1:
            if len(record) != 20:
                raise ValueError("Malformed SHP point")
            geometries.append(finite_xy(struct.unpack_from("<dd", record, 4)))
            continue
        if len(record) < 44:
            raise ValueError("Truncated SHP polyline")
        part_count, point_count = struct.unpack_from("<II", record, 36)
        point_offset = 44 + 4 * part_count
        if not part_count or len(record) != point_offset + 16 * point_count:
            raise ValueError("Malformed SHP polyline length")
        starts = list(struct.unpack_from(f"<{part_count}I", record, 44))
        ends = starts[1:] + [point_count]
        if starts[0] != 0 or any(b - a < 2 for a, b in zip(starts, ends)):
            raise ValueError("Malformed SHP parts")
        points = [finite_xy(struct.unpack_from("<dd", record, point_offset + 16 * i))
                  for i in range(point_count)]
        geometries.append([points[a:b] for a, b in zip(starts, ends)])
    return declared_kind, geometries


def read_layer(archive, name, expected_kind, projection):
    if archive.read(name + ".PRJ").decode("ascii") != projection:
        raise ValueError(f"Coordinate system mismatch in {name}")
    attributes = read_dbf(archive.read(name + ".DBF"))
    kind, shapes = read_shp(archive.read(name + ".SHP"))
    if kind != expected_kind or len(attributes) != len(shapes):
        raise ValueError(f"Geometry/attribute mismatch in {name}")
    return list(zip(attributes, shapes))


def project(longitude_east_deg, latitude_deg):
    return [RADIUS_M * math.cos(math.radians(STANDARD_PARALLEL_DEG)) *
            math.radians(longitude_east_deg - CENTRAL_MERIDIAN_DEG),
            RADIUS_M * math.radians(latitude_deg)]


def unproject(xy):
    return [CENTRAL_MERIDIAN_DEG + math.degrees(
        xy[0] / (RADIUS_M * math.cos(math.radians(STANDARD_PARALLEL_DEG)))),
        math.degrees(xy[1] / RADIUS_M)]


def local_xy(xy, origin):
    # Millimetre output quantization limits file size; it is not uncertainty.
    return [round(xy[0] - origin[0], 3), round(xy[1] - origin[1], 3)]


def normalize(archive_bytes, manifest):
    archive_record = manifest["files"][0]
    if sha256(archive_bytes) != archive_record["sha256"]:
        raise ValueError("Source archive SHA-256 differs from pinned manifest")
    with zipfile.ZipFile(io.BytesIO(archive_bytes)) as archive:
        if len(archive.namelist()) != len(set(archive.namelist())):
            raise ValueError("Duplicate archive members")
        projection = archive.read(EQUIPMENT_LAYER + ".PRJ").decode("ascii")
        if projection != manifest["native_crs_wkt"]:
            raise ValueError("Source PRJ differs from pinned manifest")
        equipment = read_layer(archive, EQUIPMENT_LAYER, 1, projection)
        stations = read_layer(archive, STATION_LAYER, 1, projection)
        origins = [xy for row, xy in equipment if row["Equipment"] == "LM descent stage"]
        station_origins = [xy for row, xy in stations if row["Station"] == "LM"]
        if len(origins) != 1 or station_origins != origins:
            raise ValueError("Equipment LM and station LM do not uniquely agree")
        origin = origins[0]
        reference = manifest["scene_station"]
        reference_xy = project(reference["longitude_east_deg"], reference["latitude_deg"])
        difference = [origin[i] - reference_xy[i] for i in range(2)]
        longitude, latitude = unproject(origin)
        result = {
            "schema_version": "1.0.0",
            "title": "Apollo 11 mapped surface plan",
            "source": {"id": "lroc-apollo11-spatiotemporal", "url": manifest["source_url"],
                       "archive_path": archive_record["raw_path"],
                       "archive_sha256": archive_record["sha256"],
                       "citation": manifest["citation"], "credit": manifest["credit"]},
            "coordinate_system": {
                "type": "lunar-projected-local-offsets", "native_crs_wkt": projection,
                "radius_m": RADIUS_M, "standard_parallel_deg": STANDARD_PARALLEL_DEG,
                "central_meridian_deg": CENTRAL_MERIDIAN_DEG,
                "units": "m", "scene_axes": "x east, y up, z south",
                "local_method": "Subtract source LM projected x/y; preserve map orientation and scale.",
                "output_quantization_m": 0.001,
                "quantization_note": "Storage precision only, not a positional accuracy claim.",
                "height_m": None, "height_note": "No source elevation; renderer samples existing terrain."
            },
            "registration": {
                "method": "Single-anchor translation: source LM is scene origin.",
                "source_lm_xy_m": origin,
                "source_lm_longitude_east_deg": longitude, "source_lm_latitude_deg": latitude,
                "scene_station": reference,
                "source_lm_minus_scene_station_projected_m": difference,
                "source_lm_minus_scene_station_distance_m": math.hypot(*difference),
                "scene_translation_from_station_projected_m": [-d for d in difference],
                "absolute_registration_validated": False,
                "note": "The published station and native map differ by about 0.5 m. Anchoring their LMs together is a display registration, not a measured error bound or a validated terrain/global-frame tie."
            },
            "uncertainty": {
                "position_covariance_m2": None,
                "reason": "No per-feature positional covariance supplied in the imported shapefiles/readmes.",
                "status": "mapped-reconstruction",
                "limitations": [
                    "Mapped locations and routes combine imagery, photogrammetry and mission records; individual footprints are not measured here.",
                    "Source GET strings are retained, but do not imply continuous tracking or exact deployment times.",
                    "A whole-EVA reference plan is not a claim that every shown object was present simultaneously or survives today.",
                    "The map projection is lunar, not WGS84; x/y offsets are projected metres, not a fitted 3D local tangent frame."
                ]
            },
            "equipment": [], "traverses": [], "photo_stations": []
        }
        for number, (row, xy) in enumerate(equipment, 1):
            east, north = local_xy(xy, origin)
            result["equipment"].append({
                "id": re.sub(r"[^a-z0-9]+", "-", row["Equipment"].lower()).strip("-"),
                "name": row["Equipment"], "source_layer": EQUIPMENT_LAYER,
                "source_record_number": number, "source_record": row,
                "source_xy_m": xy, "east_m": east, "north_m": north,
                "scene_horizontal_xz_m": [east, -north],
                "position_covariance_m2": None
            })
        for astronaut, (name, path_layer, point_layer) in TRAVERSE_LAYERS.items():
            points = read_layer(archive, point_layer, 1, projection)
            point_map = {row["ID"]: row for row, _ in points}
            if len(point_map) != len(points):
                raise ValueError(f"Duplicate point IDs for {astronaut}")
            traverse = {"astronaut": astronaut, "name": name, "source_layer": path_layer,
                        "segments": []}
            for number, (row, parts) in enumerate(read_layer(archive, path_layer, 3, projection), 1):
                if row["ID"] not in point_map:
                    raise ValueError(f"Missing start-point ID for {astronaut}")
                for part_number, coordinates in enumerate(parts, 1):
                    traverse["segments"].append({
                        "source_id": row["ID"], "source_record_number": number,
                        "source_part_number": part_number, "source_record": row,
                        "start_get": point_map[row["ID"]]["G_E_Time"],
                        "source_xy_m": coordinates,
                        "east_north_m": [local_xy(xy, origin) for xy in coordinates]
                    })
            result["traverses"].append(traverse)
        for camera, layer in PHOTO_LAYERS.items():
            for number, (row, xy) in enumerate(read_layer(archive, layer, 1, projection), 1):
                east, north = local_xy(xy, origin)
                result["photo_stations"].append({
                    "id": f"{camera.lower()}-{number}", "camera": camera,
                    "name": f"{camera} {row['Magazine']}/{row['ID']}",
                    "source_layer": layer, "source_record_number": number,
                    "source_record": row, "get": row["G_E_Time"],
                    "source_xy_m": xy, "east_m": east, "north_m": north,
                    "position_covariance_m2": None
                })
        return result


def encode(result):
    return (json.dumps(result, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n").encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--archive", type=Path, default=DIRECTORY / "raw/APOLLO_11.ZIP")
    parser.add_argument("--output", type=Path, default=DIRECTORY / "site.json")
    parser.add_argument("--check", action="store_true", help="compare output without rewriting")
    args = parser.parse_args()
    manifest = json.loads((DIRECTORY / "manifest.json").read_text())
    result = normalize(args.archive.read_bytes(), manifest)
    output = encode(result)
    if args.check:
        if args.output.read_bytes() != output:
            raise SystemExit("Apollo 11 normalized output differs; re-run importer and review the change.")
        print("Apollo 11 normalized output reproduces byte-for-byte.")
    else:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_bytes(output)
        print(f"Wrote {len(result['equipment'])} equipment points, "
              f"{sum(len(t['segments']) for t in result['traverses'])} route segments, "
              f"{len(result['photo_stations'])} photo stations to {args.output.relative_to(ROOT) if args.output.is_relative_to(ROOT) else args.output}")


if __name__ == "__main__":
    main()
