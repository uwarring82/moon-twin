"""Draw the orbit-derived magnetic field map. Requires numpy and matplotlib."""
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
data = np.loadtxt(ROOT / "data/environment/crust-30km.tab.gz", skiprows=11, usecols=2)
field = np.roll(data.reshape(540, 261).T, 270, axis=1)
plt.style.use("dark_background")
fig, ax = plt.subplots(figsize=(9, 4.7), layout="constrained", facecolor="#101519")
ax.set_facecolor("#555c60")
im = ax.imshow(np.ma.masked_equal(field, 0), origin="lower", interpolation="nearest",
               extent=(-180-1/3, 180-1/3, -65.25, 65.25), cmap="cividis", vmin=0,
               vmax=13, aspect="auto")
ax.set(xlabel="East longitude (°)", ylabel="Latitude (°)", xticks=range(-180, 181, 60),
       yticks=[-65, -30, 0, 30, 65], xlim=(-180, 180-2/3))
for x, y, name, offset in [(-58.67, 7.5, "Reiner Gamma", (-55, 10)),
                            (23.33, 0.5, "Apollo 11", (6, -14))]:
    ax.plot(x, y, "o", ms=5, mfc="none", mec="white")
    ax.annotate(name, (x, y), xytext=offset, textcoords="offset points", fontsize=9,
                bbox=dict(facecolor="#141a20", edgecolor="none", pad=2, alpha=.85))
fig.colorbar(im, ax=ax, location="bottom", shrink=.85, aspect=40, pad=.14,
             label="Crustal magnetic field magnitude at 30 km altitude (nT)")
fig.savefig(ROOT / "docs/crust-field.png", dpi=145)
