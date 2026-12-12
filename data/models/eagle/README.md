# Eagle: complete landed vehicle

The immutable `apollo-lunar-module-original.glb` is the complete [NASA/Michael D.
Carbajal lunar-module model](https://science.nasa.gov/3d-resources/apollo-lunar-module/),
downloaded from the page's original GLB link. [The manifest](manifest.json)
records the download, retrieval time, byte hashes, geometry bounds, producer
and display registration. Follow [NASA's media guidance](https://www.nasa.gov/nasa-brand-center/images-and-media/)
and the model's attribution when reusing it.

`explorer/assets/eagle-landed.glb` decodes the native Draco geometry for offline
use, batches equal material/attribute groups, retains all 97,588 source triangles
and copies the original embedded image bytes and materials. Its 14 primitives
replace 157 source primitives without simplification. Single-key identity
animation tracks are checked and removed; they do not represent a lunar flight.
The browser does not need a Draco decoder or network textures.

Reproduce the derivative with Python 3.11+:

```sh
python3 -m pip install numpy==2.3.5 DracoPy==2.2.0
python3 tools/prepare_eagle_model.py --check
```

Omit `--check` to regenerate the file. The ordinary Node test suite verifies
native and derived hashes, finite decoded geometry, all triangle indices,
material and image preservation, frame compatibility with the earlier descent
derivative, and exact historical state boundaries without optional Python
packages. `tools/smoke_browser.mjs` checks the actual renderer.

## Interpretation

The viewer selects the complete vehicle from touchdown through the adopted
ascent-ignition proxy, then selects the earlier descent-stage derivative with
its exposed-deck approximation. Neither is present before touchdown. Selection
is driven by the existing historical resolver and is reversible.

Both models inherit the earlier reconstruction's scale 1.46, yaw −π/2 and
−0.145 m centre offset. The lower outer landing structure is fitted to the
terrain; the complete vehicle's upper hardware remains rigid. These are display
registration choices. The source does not establish a surveyed Eagle pose,
formal dimensional uncertainty or a timestamped surface configuration. Detailed
MESA and antenna deployment, hatch state, landing tilt, pad-clearance delay and
flight dynamics remain unresolved. Model coordinates and their numerical
precision must not be interpreted as measured engineering dimensions.
