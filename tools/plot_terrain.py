"""Render the two measured terrain footprints in the README. Needs numpy and matplotlib."""
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import json

ROOT = Path(__file__).resolve().parents[1]
grids = json.loads((ROOT / "data/terrain/grids.json").read_text())["grids"]


def heights(name):
    g = grids[name]
    return np.fromfile(ROOT / "data/terrain" / g["file"], dtype="<i2").reshape(
        g["height"], g["width"]) * g["metres_per_dn"]


fig, (world, eagle) = plt.subplots(1, 2, figsize=(11, 4.65), width_ratios=(1.75, 1),
                                  layout="constrained")
global_km = np.roll(heights("global"), grids["global"]["width"] // 2, axis=1) / 1000
im = world.imshow(global_km, extent=(-180, 180, -90, 90), cmap="cividis", origin="upper")
world.set(title="Global lunar relief · LOLA", xlabel="East longitude (°)", ylabel="Latitude (°)",
          xticks=range(-180, 181, 60), yticks=range(-90, 91, 30))
sites = [(23.47314, .67416, "Apollo 11", (5, 6)), (177.5885, -45.4561, "Chang’e 4", (-63, -13))]
for x, y, label, offset in sites:
    world.scatter(x, y, s=22, facecolor="white", edgecolor="black", linewidth=.7)
    world.annotate(label, (x, y), xytext=offset, textcoords="offset points", color="white",
                   fontsize=8, bbox=dict(facecolor="#111921", edgecolor="none", alpha=.8, pad=2))
fig.colorbar(im, ax=world, location="bottom", shrink=.85, label="Height above 1,737.4 km sphere (km)")
detail = eagle.imshow(heights("eagle"), extent=(-257, 257, -257, 257), origin="upper", cmap="cividis")
eagle.plot(0, 0, "+", color="white", markersize=12, markeredgewidth=1.6)
eagle.set(title="Tranquility Base · LROC", xlabel="East of Eagle (m)", ylabel="North of Eagle (m)",
          xticks=[-200, 0, 200], yticks=[-200, 0, 200])
fig.colorbar(detail, ax=eagle, location="bottom", shrink=.85, label="Height relative to Eagle (m)")
fig.savefig(ROOT / "docs/terrain.png", dpi=155)
