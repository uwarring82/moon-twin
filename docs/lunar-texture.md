# Moon Twin entrance texture

`moon-globe.jpg` combines two maps from NASA Goddard’s [CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit/) (Scientific Visualization Studio #4720). Visualization by Ernie Wright (USRA), science by Noah Petro (NASA/GSFC). Credit to NASA, Arizona State University and the Lunar Reconnaissance Orbiter LROC and LOLA teams. Moon Twin converts the source imagery to grayscale and derives local slopes for illumination at render time.

- [2025 LROC color map](https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004700/a004720/lroc_color_16bit_srgb_4k.tif) at 4096 × 2048. The Wide Angle Camera mosaic covers 70° S to 70° N. The source uses lower-resolution LOLA laser reflectance at the poles.
- [LOLA elevation](https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004700/a004720/ldem_16_uint.tif) at 5760 × 2880. Each unsigned 16-bit value encodes height in half metres with a 20000-count offset. Height above the 1737.4 km reference sphere in metres is `0.5 * (value - 20000)`.

## Reading the texture

The equirectangular image runs from 180° W to 180° E and from the north pole down to the south pole. Both 0° longitude and 0° latitude cross the image centre. Use ordinary unsigned RGB samples with no automatic sRGB-to-linear conversion.

- Red contains the grayscale base tone in display space.
- Green and blue encode eastward and northward rise per metre of horizontal distance, respectively. Decode each 8-bit channel as `(value - 128) / 256`. The conversion clips slopes outside approximately ±0.5.
- In the local east, north, outward basis the unit terrain normal is `normalize(vec3(-eastSlope, -northSlope, 1.0))`.

The converter resamples the 16-bit heights with Lanczos3 and computes central differences. It wraps longitudinal samples across the far-side seam and increases longitudinal sampling distance in pixels towards the poles to keep the surface distance approximately constant. At the equator one texel spans about 2.67 km. The map supports visual exploration and local slope lighting. It omits ray-traced terrain shadows and absolute elevations.

## Rebuilding

Run the following alongside a copy of [make-moon-globe.cjs](../tools/make-moon-globe.cjs) in a temporary directory. Node 24.24.0 and sharp 0.35.6 (libvips 8.18.8, mozjpeg 0826579) produced the checked output. Only the resulting JPEG is needed by the browser.

```sh
npm install --no-save sharp@0.35.6
base=https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004700/a004720
curl -fLSO "$base/lroc_color_16bit_srgb_4k.tif"
curl -fLSO "$base/ldem_16_uint.tif"
node make-moon-globe.cjs
```

The script verifies both input hashes and checks RGB root-mean-square errors after decoding. The 3,987,444-byte JPEG uses quality 90 with 4:4:4 sampling to retain full resolution for all three fields. Measured channel errors are 3.52, 2.42 and 3.23 levels out of 255. Different encoder versions may produce different JPEG bytes.

### SHA-256

```text
9731fa8af425b6c2f88f277ecca82bf8c603f3743894f64ed7b25c5bfefa22ff  lroc_color_16bit_srgb_4k.tif
45a2b32d56e81ed30db07fead8abc842b249b6511219d9ca2c53f81bc2dc5d62  ldem_16_uint.tif
5a6755d41be702e8a0890576325d59979e2b117ea18ca8b6e5d68a1733de36f1  moon-globe.jpg
```
