# Apollo 11 surface equipment

Reconstruction increment · 12 December 2026

The surface explorer adds simplified physical geometry for the lunar television
camera, laser reflector, passive seismic package and pre-ascent flag. Their
horizontal positions retain the existing LROC mapping. Their shapes combine
documented design dimensions, published photographic reconstruction and declared
display choices. The [machine-readable manifest](../data/models/apollo11-equipment/manifest.json)
is the sole numerical input to the geometry generator.

## Evidence for the shapes

| Object | Quantitative input | Status and remaining choices |
|---|---|---|
| Television camera | The Apollo 11 press kit gives a body 10.6 × 6.5 × 3.4 inches; the renderer converts these to 0.26924 × 0.1651 × 0.08636 m. | Nominal flight design. The axis assignment follows its general form; tripod, lens and pointing are illustrative. This is the Westinghouse black-and-white lunar TV camera. |
| Laser Ranging Retroreflector (LRRR) | A 0.46 m square panel carrying a 10 × 10 array of 0.038 m diameter fused-silica corner cubes. | Documented design. The support, height and material response are simplified. A 23.5° westward panel tilt approximates the mean Earth direction at the site's longitude; it is not a fitted alignment. |
| Passive Seismic Experiment Package (PSEP) | Published lunar photogrammetry gives two 1.866 × 0.328 m panels, with top/bottom edge separations 1.463/1.793 m. The Smithsonian qualification-hardware description gives a 0.23 m diameter, 0.29 m high sensor enclosure. | Photographic reconstruction and a hardware analogue. The panel tilt follows from those dimensions, about 30° from vertical. Antenna height, pallet, blanket outline and exact azimuth remain approximate. |
| Flag | Published photogrammetry gives a 1.18 m visible crossbar span, 0.83 m cloth height and 2.17 m above-ground staff. It estimates a roughly 2° westward lean and a crossbar 24° south of east. | A fixed approximate pose. The cloth was bunched, so the visible span is not its unfolded length. Folds, pole thickness and fabric appearance are illustrative. |

The PSEP and flag photogrammetry is the original work of **Vladislav Pustynski
and Eric M. Jones**, hosted in NASA's Apollo Lunar Surface Journal. This project
imports their reported values; it has not reproduced that photographic fit.
Their PSEP comparison uses a Smithsonian qualification unit whose deployment
linkage differs from the lunar configuration. Neither millimetre output digits
nor agreement with an analogue supplies a complete uncertainty budget.

Primary and original source links:

- [Apollo 11 Press Kit](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/Apollo11_Press-Kit_restored.pdf), printed page 77 (PDF page 83), lunar television camera.
- [ILRS reflector characteristics](https://ilrs.cddis.eosdis.nasa.gov/missions/satellite_missions/current_missions/ap11_reflector.html) and [JPL's array description](https://www.jpl.nasa.gov/news/apollo-11-experiment-still-going-strong-after-35-years/).
- [Pustynski and Jones photogrammetry](https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11Photogrammetry.html), §§4.1 and 4.4.
- [Smithsonian PSEP qualification model, NASM A19730062000](https://3d.si.edu/object/nasm_A19730062000).

## What was left on the Moon?

The TV camera, laser reflector, seismometer package and planted flag were left at
Tranquility Base. The flag was **not brought home**. NASA's historical account
says Aldrin reported seeing it knocked over during liftoff. The ascent film
begins after the module is airborne and does not independently record that
event. A probable toppling is therefore retained as historical evidence, while
the exact fallen pose and present fabric condition remain unresolved.

The flag had already changed orientation between the EVA and the predeparture
window photography. A single fixed flag mesh is consequently an approximation
even within the interval when standing is established. See [NASA's flag
history](https://www.nasa.gov/history/flag-day-flying-high-the-stars-and-stripes-in-space/)
and [its predeparture photograph account](https://www.nasa.gov/history/50-years-ago-apollo-11-the-journey-home/).

The PSEP's continued presence does not mean continued operation. NASA records
loss of response at **04:00 UT on 25 August 1969**. This transition is retained
in the artifact registry. Before it, the renderer also makes no claim of
continuous telemetry: the package's operation depended on illumination and
operational state. See [NASA's seismic experiment
history](https://science.nasa.gov/resource/apollo-11-seismic-experiment/).

## Historical visibility

The [artifact registry](../data/missions/artifacts.json) separates physical
presence, deployment knowledge and hardware condition:

| Interval | TV camera, LRRR and PSEP at their mapped positions | Flag |
|---|---|---|
| Before EVA hatch opening | No deployed mesh. Stowed hardware is outside this geometry layer. | No deployed mesh. |
| EVA, 02:39:33–05:11:13 UTC on 21 July 1969 | Exact deployment times have not been imported; presence stays `null` and the physical meshes remain hidden. | The same conservative unknown deployment interval. |
| After EVA closure, before ascent | Approximate deployed geometry. | Approximate standing geometry. |
| After the adopted ascent-ignition boundary, 17:54:00.790 UTC | Nominal historical geometry remains; later condition is unresolved. | Recorded as left behind, probably toppled. An upright or arbitrary fallen mesh is not shown. |

This visibility rule is a conservative evidence boundary, not a claim that the
objects were deployed at hatch closure. Known spatial reference markers remain
available even when a physical object's state or pose is unresolved. After
ascent, the flag marker denotes its original mapped anchor, not a surveyed
fallen location. No trajectory or exact fall time is inferred from the ascent
ignition proxy.

## Reproducibility and next calibration

Terrain seating is a display derivation. The rigid PSEP hardware receives the minimum nonnegative lift needed to clear the existing terrain at its vertices, keeping source panel dimensions and tilt fixed. The blanket follows the rendered terrain and support feet meet it. This prevents a mesh intersection without introducing a claim of surveyed height, attitude or contact geometry. The renderer exposes the derived correction as `userData.terrainSeatingLiftM`.

The numerical manifest, artifact history and retained LROC input form a
reproducible chain into the procedural meshes. Positions use the same
[single-anchor registration](apollo11-registration.md) as the site plan;
equipment elevation and local attitude are not independently surveyed.
Materials, support details, solar-cell grids and flag folds are visual choices.
There is no simulated retroreflector efficiency, instrument response, cable
dynamics or fabric aging.

The next calibration should use a declared subset of primary surface photographs
to fit camera attitude, instrument pose and terrain contact, with separate
photographs reserved for validation. Report projected-feature and shadow
residuals and their uncertainty. Existing imported photogrammetric dimensions
should be treated as prior evidence, rather than counted as an independent
validation of the same imagery.
