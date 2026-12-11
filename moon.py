"""Query the bundled Moon Twin datasets offline with Python 3.9 or newer."""
import argparse
import gzip
from functools import lru_cache
import json
import math
from pathlib import Path
import struct

import lunar_weather

DATA = Path(__file__).resolve().parent / "data"
GRIDS = json.loads((DATA / "terrain/grids.json").read_text())["grids"]
BODY = json.loads((DATA / "body.json").read_text())["parameters"]


@lru_cache(maxsize=3)
def raster(name):
    grid = GRIDS[name]
    values = (DATA / "terrain" / grid["file"]).read_bytes()
    if len(values) != grid["width"] * grid["height"] * 2:
        raise ValueError(f"{name} raster size disagrees with its metadata")
    return values


def bilinear(name, row, col, *, wrap=False):
    grid = GRIDS[name]
    w, h = grid["width"], grid["height"]
    i, j = math.floor(row), math.floor(col)
    dy, dx = row - i, col - j
    data = raster(name)

    def sample(y, x):
        x = x % w if wrap else min(x, w - 1)
        return struct.unpack_from("<h", data, 2 * (min(y, h - 1) * w + x))[0]

    top = (1 - dx) * sample(i, j) + dx * sample(i, j + 1)
    bottom = (1 - dx) * sample(i + 1, j) + dx * sample(i + 1, j + 1)
    return ((1 - dy) * top + dy * bottom) * grid["metres_per_dn"]


def surface(latitude, longitude):
    """Sample pixel-centred LOLA heights, wrapping east longitude across the seam."""
    if not -90 <= latitude <= 90 or not math.isfinite(longitude):
        raise ValueError("use finite longitude and latitude between −90 and 90 degrees")
    grid = GRIDS["global"]
    ppd = grid["samples_per_degree"]
    # The polar caps use the nearest latitude row. Longitude retains its input meridian.
    row = min(grid["height"] - 1, max(0, (90 - latitude) * ppd - 0.5))
    col = (longitude % 360) * ppd - 0.5
    height = bilinear("global", row, col, wrap=True)
    radius = grid["reference_radius_m"] + height
    gm = BODY["gm"]["value"]
    return {"source": "LDEM_4", "frame": grid["frame"], "latitude_deg": latitude,
            "east_longitude_deg": longitude % 360, "height_above_sphere_m": height,
            "radius_m": radius, "central_gravity_m_s2": gm / radius**2,
            "point_mass_escape_speed_m_s": math.sqrt(2 * gm / radius)}


def local(east_m, north_m, grid_name="eagle"):
    """Read either local raster using metres east and north from Eagle."""
    if grid_name not in {"eagle", "regional"}:
        raise ValueError("select the eagle or regional survey")
    grid = GRIDS[grid_name]
    east0, north0 = grid["center_east_north_from_eagle_m"]
    col = (grid["width"] - 1) / 2 + (east_m - east0) / grid["spacing_m"]
    row = (grid["height"] - 1) / 2 - (north_m - north0) / grid["spacing_m"]
    if not (0 <= row <= grid["height"] - 1 and 0 <= col <= grid["width"] - 1):
        raise ValueError(f"point lies outside the {grid_name} grid")
    return {"grid": grid_name, "east_from_eagle_m": east_m, "north_from_eagle_m": north_m,
            "local_height_m": bilinear(grid_name, row, col), "datum": grid["datum"]}


def crust_field(latitude, longitude):
    """Sample the closest PDS map cell along each coordinate at 30 km altitude."""
    if not -65 <= latitude <= 65 or not math.isfinite(longitude):
        raise ValueError("use finite longitude and latitude within the mapped range, −65 to 65 degrees")
    lon_index = math.floor((longitude % 360) * 1.5 + 0.5) % 540
    lat_index = math.floor((latitude + 65) * 2 + 0.5)
    # PDS4 label gives 521 header bytes and 64 bytes per row including CRLF.
    with gzip.open(DATA / "environment/crust-30km.tab.gz", "rb") as table:
        table.seek(521 + (261 * lon_index + lat_index) * 64)
        lon, lat, strength, radial, east, north = map(float, table.read(64).split())
    valid = strength != 0
    return {"source": "crust-field", "altitude_above_mean_radius_km": 30,
            "grid_latitude_deg": lat, "grid_east_longitude_deg": lon, "valid": valid,
            "magnitude_nT": strength if valid else None,
            "radial_east_north_nT": [radial, east, north] if valid else None}


def environment():
    """Evaluate the geocentric eclipse alignment from Moon-centred geometric rays."""
    snapshot = json.loads((DATA / "environment/solar-system.json").read_text())
    states = {b["naif_id"]: b["position_km"] for b in snapshot["states"]}
    moon = states[301]
    rays = [[x - m for x, m in zip(states[target], moon)] for target in (399, 10)]
    earth, sun = rays
    d_earth, d_sun = math.hypot(*earth), math.hypot(*sun)
    cosine = sum(a * b for a, b in zip(earth, sun)) / (d_earth * d_sun)
    separation = math.degrees(math.acos(min(1, max(-1, cosine))))
    return {"epoch_tdb": snapshot["epoch_tdb"], "axes": snapshot["axes"],
            "moon_to_earth_km": d_earth, "moon_to_sun_km": d_sun,
            "earth_sun_separation_from_moon_deg": separation}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    globe = commands.add_parser("surface", help="global latitude and east longitude, degrees")
    globe.add_argument("latitude", type=float)
    globe.add_argument("longitude", type=float)
    field = commands.add_parser("field", help="crustal magnetic field at 30 km above the lunar sphere")
    field.add_argument("latitude", type=float)
    field.add_argument("longitude", type=float, help="east longitude in degrees")
    region = commands.add_parser("local", help="east and north offsets from Eagle, metres")
    region.add_argument("east", type=float)
    region.add_argument("north", type=float)
    region.add_argument("--grid", default="eagle", choices=("eagle", "regional"))
    commands.add_parser("environment", help="Solar System geometry at the bundled eclipse epoch")
    weather = commands.add_parser("weather", help="local argon, impact ejecta and synthetic debris")
    weather.add_argument("--minutes", type=float, default=30, help="elapsed scenario minutes (0–120)")
    weather.add_argument("--cold", action="store_true", help="hold soil at 95 K throughout")
    weather.add_argument("--outgas-flux", type=float, default=lunar_weather.OUTGAS_FLUX,
                         help="fresh argon atoms per square metre per second")
    weather.add_argument("--shower-factor", type=float, default=5,
                         help="impact flux multiplier from minute 20 to 30 (1 disables the pulse)")
    args = parser.parse_args()
    try:
        if args.command == "surface":
            result = surface(args.latitude, args.longitude)
        elif args.command == "field":
            result = crust_field(args.latitude, args.longitude)
        elif args.command == "local":
            result = local(args.east, args.north, args.grid)
        elif args.command == "weather":
            result = lunar_weather.simulate(BODY, args.minutes, warming=not args.cold,
                                           flux=args.outgas_flux, shower_factor=args.shower_factor)
        else:
            result = environment()
    except ValueError as exc:
        parser.error(str(exc))
    print(json.dumps(result, indent=2, ensure_ascii=False))
