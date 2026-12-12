"""Decode and batch NASA's complete lunar-module model for the offline viewer.

Reproduction needs Python 3.11+, NumPy and DracoPy:
  python3 -m pip install numpy==2.3.5 DracoPy==2.2.0
  python3 tools/prepare_eagle_model.py

The immutable original remains in data/models/eagle/. The derivative preserves
the decoded geometry and materials, merging meshes only to reduce draw calls.
It requires no Draco decoder or external texture requests in the browser.
"""

import argparse
import copy
import hashlib
import importlib.metadata
import json
from pathlib import Path
import struct

import DracoPy
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data/models/eagle/apollo-lunar-module-original.glb"
OUTPUT = ROOT / "explorer/assets/eagle-landed.glb"
SOURCE_SHA256 = "379101dfcee399267addf771709107c35e826b0b9e5233272f123e4c8a585c4e"

def build():
    raw = SOURCE.read_bytes()
    if hashlib.sha256(raw).hexdigest() != SOURCE_SHA256:
        raise ValueError("NASA source bytes do not match the retained acquisition")
    if importlib.metadata.version("DracoPy") != "2.2.0":
        raise ValueError("Use the pinned DracoPy 2.2.0 decoder")
    magic, version, length = struct.unpack_from("<III", raw)
    if (magic, version, length) != (0x46546C67, 2, len(raw)):
        raise ValueError("Invalid source GLB")
    size, kind = struct.unpack_from("<II", raw, 12)
    if kind != 0x4E4F534A:
        raise ValueError("Expected a JSON chunk")
    original = json.loads(raw[20:20 + size])
    offset = 20 + size
    bsize, bkind = struct.unpack_from("<II", raw, offset)
    if bkind != 0x004E4942:
        raise ValueError("Expected an embedded BIN chunk")
    binary = raw[offset + 8:offset + 8 + bsize]
    # This acquisition has no node transforms or skins; its animation tracks
    # contain identity keys only. Reject another structure instead of silently
    # flattening transformed or animated vertices.
    if len(original["meshes"]) != 134 or any(
        key in node for node in original["nodes"]
        for key in ("matrix", "translation", "rotation", "scale", "skin")
    ):
        raise ValueError("Unexpected source scene structure")

    def native_view(index):
        view = original["bufferViews"][index]
        if view.get("buffer", 0) != 0:
            raise ValueError("Unexpected external buffer")
        offset = view.get("byteOffset", 0)
        return binary[offset:offset + view["byteLength"]]

    identity = {"translation": (0, 0, 0), "rotation": (0, 0, 0, 1), "scale": (1, 1, 1)}
    for animation in original.get("animations", []):
        for channel in animation["channels"]:
            expected = identity[channel["target"]["path"]]
            accessor = original["accessors"][animation["samplers"][channel["sampler"]]["output"]]
            if accessor["componentType"] != 5126 or accessor["count"] != 1:
                raise ValueError("Only single-key identity animation can be removed")
            values = struct.unpack_from("<" + "f" * len(expected), native_view(accessor["bufferView"]), accessor.get("byteOffset", 0))
            if values != expected:
                raise ValueError("Non-identity source animation cannot be removed")

    groups = {}
    for mesh in original["meshes"]:
        for primitive in mesh["primitives"]:
            if primitive.get("mode", 4) != 4:
                raise ValueError("Only source triangles are supported")
            draco = primitive["extensions"]["KHR_draco_mesh_compression"]
            decoded = DracoPy.decode(native_view(draco["bufferView"]))
            names = tuple(sorted(primitive["attributes"]))
            key = primitive["material"], names
            group = groups.setdefault(key, {"attributes": {name: [] for name in names},
                                             "indices": [], "vertices": 0})
            count = len(decoded.points)
            for name in names:
                values = decoded.get_attribute_by_unique_id(draco["attributes"][name])["data"]
                if len(values) != count or not np.isfinite(values).all():
                    raise ValueError("Invalid decoded attribute")
                group["attributes"][name].append(values.astype("<f4"))
            group["indices"].append(decoded.faces.astype("<u4") + group["vertices"])
            group["vertices"] += count

    document = {"asset": {"version": "2.0", "generator": "Moon Twin prepare_eagle_model.py; DracoPy 2.2.0"},
                "scene": 0, "scenes": [{"nodes": [0]}],
                "nodes": [{"name": "NASA Apollo Lunar Module", "mesh": 0}],
                "meshes": [{"name": "Complete lunar module; source geometry", "primitives": []}],
                "accessors": [], "bufferViews": [], "buffers": [],
                "materials": copy.deepcopy(original["materials"]),
                "textures": copy.deepcopy(original["textures"]),
                "samplers": copy.deepcopy(original["samplers"]), "images": [],
                "extensionsUsed": [ext for ext in original["extensionsUsed"]
                                   if ext != "KHR_draco_mesh_compression"]}
    output_binary = bytearray()

    def add_view(data, target=None):
        output_binary.extend(b"\0" * (-len(output_binary) % 4))
        view = {"buffer": 0, "byteOffset": len(output_binary), "byteLength": len(data)}
        if target is not None:
            view["target"] = target
        index = len(document["bufferViews"])
        document["bufferViews"].append(view)
        output_binary.extend(data)
        return index

    def add_accessor(values, name):
        index = len(document["accessors"])
        is_indices = name == "indices"
        view = add_view(values.tobytes(), 34963 if is_indices else 34962)
        accessor = {"bufferView": view, "componentType": 5125 if is_indices else 5126,
                    "count": int(values.size if is_indices else len(values)),
                    "type": "SCALAR" if is_indices else "VEC" + str(values.shape[1])}
        if name == "POSITION":
            accessor.update(min=values.min(axis=0).tolist(), max=values.max(axis=0).tolist())
        document["accessors"].append(accessor)
        return index

    for (material, names), group in groups.items():
        attributes = {name: add_accessor(np.concatenate(group["attributes"][name]), name) for name in names}
        indices = add_accessor(np.concatenate(group["indices"]), "indices")
        document["meshes"][0]["primitives"].append({"attributes": attributes,
                                                    "indices": indices, "material": material, "mode": 4})
    for image in original["images"]:
        copied = copy.deepcopy(image)
        copied["bufferView"] = add_view(native_view(image["bufferView"]))
        document["images"].append(copied)
    document["buffers"] = [{"byteLength": len(output_binary)}]
    encoded = json.dumps(document, sort_keys=True, separators=(",", ":"), allow_nan=False).encode()
    encoded += b" " * (-len(encoded) % 4)
    output_binary.extend(b"\0" * (-len(output_binary) % 4))
    length = 12 + 8 + len(encoded) + 8 + len(output_binary)
    return (struct.pack("<III", 0x46546C67, 2, length)
            + struct.pack("<II", len(encoded), 0x4E4F534A) + encoded
            + struct.pack("<II", len(output_binary), 0x004E4942) + output_binary)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="compare retained derivative byte for byte")
    args = parser.parse_args()
    result = build()
    if args.check:
        if not OUTPUT.is_file() or OUTPUT.read_bytes() != result:
            raise SystemExit("The retained model differs from its reproducible derivative")
        print("Verified the complete lunar-module derivative byte for byte")
    else:
        OUTPUT.write_bytes(result)
        print("Wrote", OUTPUT.name, len(result), "bytes; SHA-256", hashlib.sha256(result).hexdigest())
