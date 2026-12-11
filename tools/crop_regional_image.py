"""Crop the LROC 5 m Apollo 11 high-Sun browse GeoTIFF to the explorer footprint.

Download NAC_ROI_APOLLO11HIA_E010N0234_5M.TIF from the 5 m product linked in
docs/terrain.md, then run: python3 tools/crop_regional_image.py path/to/file.TIF
Needs Pillow. The explorer uses the bundled result directly.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE_SHA256 = "1080608524d9e8693f3f611a49a3274175b3e6261fac1dfc412b80c690daf717"


def crop(source):
    if hashlib.sha256(source.read_bytes()).hexdigest() != SOURCE_SHA256:
        raise ValueError("Expected the archived 5 m LROC browse GeoTIFF")
    grids = json.loads((ROOT / "data/terrain/grids.json").read_text())["grids"]
    radius = grids["global"]["reference_radius_m"]
    station_e, station_n = grids["regional"]["center_east_north_from_eagle_m"]
    with Image.open(source) as image:
        # Equirectangular on the product's sphere, central meridian 23.4° E,
        # standard parallel 1° N. The GeoTIFF tie point is a pixel corner.
        east = radius * math.radians(23.47314 - 23.4) * math.cos(math.radians(1)) + station_e
        north = radius * math.radians(0.67416) + station_n
        _, _, _, left, top, _ = image.tag_v2[33922]
        dx, dy, _ = image.tag_v2[33550]
        cx, cy = (east - left) / dx, (top - north) / dy
        box = (cx - 1000, cy - 1000, cx + 1000, cy + 1000)
        tile = image.transform((2000, 2000), Image.Transform.EXTENT, box, Image.Resampling.BILINEAR)
        tile.save(ROOT / "explorer/assets/apollo11-region.webp", quality=90, method=6)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    crop(parser.parse_args().source)
