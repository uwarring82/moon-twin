# Apollo 11 photographs · fixture v1

This fixture retains two unaltered, high-resolution NASA Johnson Space Center
JPEG downloads and the primary government frame-index report. Their exact
bytes, URLs, image dimensions, acquisition gaps, camera metadata and rights are
recorded in [`manifest.json`](manifest.json).

| NASA photograph | Role in this increment | Retained image |
|---|---|---|
| AS11-40-5952 | Close-up LRRR image for a planar projection diagnostic | [`raw/AS11-40-5952.JPG`](raw/AS11-40-5952.JPG), 4400 × 4600 pixels |
| AS11-40-5950 | Contextual frame reserved from the new fit and diagnostic | [`raw/AS11-40-5950.JPG`](raw/AS11-40-5950.JPG), 4400 × 4600 pixels |

Both files are the NASA Gateway's high-resolution downloads, catalogued as
uncropped and unannotated. They were not rotated, cropped, resized, corrected or
recompressed here. They are archival JPEG derivatives of film, not camera-raw
data. The files contain no EXIF camera or exposure metadata.

**Credit:** NASA Johnson Space Center, Earth Science and Remote Sensing Unit.
Keep the NASA photograph IDs and [source catalogue](https://eol.jsc.nasa.gov/)
with any display. The manifest contains the provider's requested full credit
and [reuse terms](https://eol.jsc.nasa.gov/FAQ/default.htm).

## Metadata that can be verified

[`raw/NASA-TM-X-64350.pdf`](raw/NASA-TM-X-64350.pdf) is the original downloadable
report from [NTRS record 19700025193](https://ntrs.nasa.gov/citations/19700025193),
*Apollo 11 photography: 70-mm, 16-mm, and 35-mm frame index*, February 1970.
Printed page 66 (PDF page 72), Magazine S sheet 8 of 9, identifies the two
frames. It records color SO 168 film and a nominal 60 mm lens, with qualitative
direction and quality descriptors. Quantitative pose, photo scale and exposure
times remain unfilled. The source itself warns that its preliminary index can
contain errors.

[`metadata/frame-index-rows.json`](metadata/frame-index-rows.json) is a small
manual transcription of that table. Ditto marks are expanded; empty cells stay
`null`. The transcription names the source-file hash and page, making every
imported value inspectable.

Manufacturer and NASA-hosted historical material identify the Hasselblad Data
Camera, Zeiss Biogon 60 mm f/5.6 lens and reseau plate. Those instrument
specifications do not supply a calibration for these particular scans. The
nominal f/5.6 designation is not an exposure setting. Film/scanner distortion,
principal distance and point, camera attitude, focus and exposure remain
unresolved. HTTP `Last-Modified` headers identify server file properties, not
the lunar exposure or scan-creation epoch.

## Coordinates and reservation

Any annotations must name the image hash and use the full retained image:
pixel-centre coordinate `(0, 0)` is the upper-left decoded pixel, with x to the
right and y downward. There is no implicit resize or image rotation. Do not
silently replace a scan with another file carrying the same NASA image ID.

The source-import step adds no photograph feature measurements. Subsequent
control/check annotations and any estimated transform belong to the benchmark
case, separate from these native files. The reserved 5950 frame is excluded
from this increment's fitting, tuning and diagnostic residuals.

This reservation is local to the new benchmark. It does **not** make 5950
independent of all existing Moon Twin inputs: published Pustynski–Jones
photogrammetry already informed production PSEP dimensions, and the mapping
may share Apollo imagery. The manifest records that ancestry. A same-image
planar diagnostic cannot establish an absolute lunar position, physical scale,
camera pose, material accuracy or a general three-dimensional error budget.
