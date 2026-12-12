# Scientific validation and historical state

This implementation provides reproducible geometry checks and makes several model boundaries explicit. It does not establish a calibrated thermal, exosphere or surface-charging twin. The [machine-readable validation plan](../data/validation/plan.json) separates numerical checks, comparisons to independently computed ephemerides, and observational comparisons that still need to be done. A missing physical accuracy estimate is `null`, with a reason.

## Shared validation plan and model observatory

The [Lunar Model Observatory](../benchmarks/README.md) provides the reproducible model comparisons in the same validation plan. Its case definitions fix the observable, conventions, dataset role and acceptance criteria; its [runner](../benchmarks/run.mjs) reports residuals, coverage and component diagnostics with source hashes. Preserve the [original benchmark baseline](../benchmarks/results/2026-12-12-baseline.md) when producing a report from the integrated source snapshot.

| Check | Retained reference | Acceptance and interpretation |
| --- | --- | --- |
| [B001](../benchmarks/cases/B001.json): 30 Sun/Earth quantities at five fixed epochs | Five-epoch Horizons tables | 0.015° azimuth/elevation and 2 arcsec diameter; inherited regression tolerances, grouped by observable and dataset role |
| [B002](../benchmarks/cases/B002.json): four March 2025 contacts | Separate 30 s Horizons tables, with 60/120 s subsampling diagnostics | The predeclared historical primary gate remains 60 s; the 5 s published claim is reported separately |
| Production eclipse regression | Independently acquired 60 s Horizons tables in `data/validation/` | Enforces 5 s for the four contacts; the sampled peak retains its separate 60 s gate |

Both Horizons acquisitions are retained with their own exact queries, bytes and provenance. Their common sampling epochs provide a consistency check; they are not independent physical observations. Horizons and Astronomy Engine have related JPL comparison ancestry, and the lunar frames and observer corrections are not yet matched. A separate calculation therefore does not imply statistically independent errors. Reference/model uncertainties and covariance remain unquantified; none of these tolerances or residuals establishes physical accuracy. [Reference ancestry](../benchmarks/references.json)

B001 distinguishes two legacy epochs from three newly selected comparison epochs. All five are now disclosed and cannot serve as future holdouts. B002 separates sampling sensitivity, root refinement and an isolated civil-time substitution; those diagnostics must not be added as independent standard uncertainties. The clock substitution changes no production physics, and future leap seconds remain unknown. [Error-budget protocol](../benchmarks/README.md#what-the-current-error-budget-can-say)

```sh
node benchmarks/run.mjs --case B001
node benchmarks/run.mjs --case B002
```

## Eclipse geometry: retained computed reference

The repository now includes the exact NASA/JPL Horizons apparent-observer responses for the Sun and Earth at the Eagle reference sphere on **14 March 2025, 04:00–10:00 UTC**, sampled each minute. [The manifest](../data/validation/horizons-eclipse.json) records the queries, retrieval times, SHA-256 hashes, units, site, returned frame and solution, and interpolation method. The retained response identifies **DE441** and **MEAN_ME (high precision)**. These are comparison inputs, not the Astronomy Engine rendering frame. [Horizons API conventions](https://ssd-api.jpl.nasa.gov/doc/horizons.html)

[The independent reference calculation](../tools/horizons_reference.mjs) converts azimuth and elevation to unit vectors, calculates the separation, and linearly interpolates the zeros of separation minus the sum or difference of the apparent angular radii. It does not use Moon Twin's ephemeris. Its archived-input contact times and the current renderer give:

| Geometric event | Retained Horizons interpolation, UTC | Moon Twin, UTC | Difference, s |
| --- | --- | --- | ---: |
| First external contact | 04:42:17.681 | 04:42:15 | −2.681 |
| First internal contact | 05:56:28.415 | 05:56:25 | −3.415 |
| Last internal contact | 08:23:42.389 | 08:23:40 | −2.389 |
| Last external contact | 09:37:57.394 | 09:37:55 | −2.394 |

The test now enforces **5 s for these four contacts**. The closest sampled alignment is 07:10 UTC; its one-minute sampling only supports a looser **60 s peak** check. Decimal interpolation output is computational precision, not submillisecond physical accuracy. This benchmark covers one site and one event. The geometry omits Earth's atmosphere and represents the apparent bodies by circular discs; the reference is an independent ephemeris calculation rather than a measured lunar irradiance curve.

```sh
node tools/horizons_reference.mjs --check
node --test tools/check_sky.mjs
```

### Combining terrain and an eclipse

The old thermal calculation multiplied the fraction of Sun outside Earth by the fraction above the terrain horizon. Those area masks are correlated when both cut the same solar disc. The [new geometry routine](../explorer/ephemeris.mjs) integrates the actual joint area above a straight horizon and outside the circular occulter. Analytic no-overlap, full-overlap and half-disc cases, reflected complements and monotonic clipping test the integration. Uniform radiance, angular-plane discs and a straight horizon across the disc remain approximations. The thermal calculation still uses incidence at the solar centre; finite-disc incidence, limb darkening and detailed sub-disc ridge shape need a further model.

Geometric contacts and horizon visibility are now separate. Each event records `visibleIntervals`, `visibleAtPeak` and the visibility reference. A below-horizon peak alone no longer rejects an event that is partly visible during ingress or egress. Visibility crossings use five-minute brackets refined to 0.5 s; very short tangent visibility intervals are not guaranteed. The current finder still uses Eagle and the reference-sphere horizon, excluding local terrain obstruction. [Regression checks](../tools/check_sky.mjs)

## Thermal convergence does not establish temperature accuracy

The model retains its documented single surface capacitance, fixed reservoir and illustrative parameters. `soilAt` exposes optional `stepMs`, `warmupHours` and `initialTemperature` for reproducible sensitivity studies; the visitor defaults remain 300 s, 48 h and 240 K. Diagnostic steps must be 1–3600 s and divide the six-hour history interval exactly; the warm-up is at least six hours. For a flat unshaded patch at **2025-03-14 06:58:51 UTC**, the 300, 150 and 75 s steps give approximately **191.264, 190.344 and 189.866 K**. The differences decrease on refinement. A longer warm-up does not materially change this particular eclipse case. On the selected lunar-night case, 48 h versus 720 h changes the result by about **0.025 K**. These are internal model comparisons, not Diviner residuals. [Integrator and checks](../explorer/soil.mjs) · [Thermal tests](../tools/check_soil.mjs)

The zero-input equilibrium near 103 K follows from the fixed 240 K reservoir and its chosen conductance. It must not be interpreted as a retrieved lunar night temperature. The regression checks also bound the selected five-minute grid-boundary discontinuities below 0.001 K. They do not prove convergence over every terrain patch or epoch.

The next physical validation should retain calibrated Diviner products and their footprint/channel metadata, compute predicted radiance through the same observation operator, and publish held-out residuals. A one-dimensional conduction model, temperature-dependent material properties and rock/roughness fraction should be evaluated against those data before claiming a temperature accuracy. [Diviner archive](https://pds-geosciences.wustl.edu/missions/lro/diviner.htm) · [Equatorial temperature analysis](https://doi.org/10.1029/2011JE003987)

## Argon quantity and spacecraft comparison

The gauge is **modeled equivalent Ar momentum flux**, calculated as `p = f N m g` for a stationary locally balanced ballistic column. It is not a measured ambient pressure. The illustrative total tracer inventory is 10¹⁴ atoms/m². Complete release corresponds to about 10.75 pPa under the model's gravity. The stored LADEE product reports number density at the spacecraft; it cannot validate this surface quantity without a transport model and trajectory sampling. The separate open-budget demonstration and the closed surface tracer remain distinct models. [Assumptions](assumptions.html#exosphere) · [LADEE product metadata](../data/environment/observations.json)

## Historical state, uncertainty and reconstruction gaps

[The artifact registry](../data/missions/artifacts.json) uses stable object IDs and start-inclusive, end-exclusive state intervals, with event time, reported precision, source IDs, missing position/uncertainty reasons and rendering limitations. [Its JSON Schema](../data/missions/artifacts.schema.json) describes the exchange format. [The resolver](../explorer/history.mjs) is deterministic across rewinds.

Eagle's descent stage appears at the retained postflight touchdown epoch, **1969-07-20T20:17:39.900Z**. The ascent transition uses the reported engine ignition **1969-07-21T17:54:00.790Z** from the SP-4029 chronology. This is a declared departure proxy; no pad-clearance delay is resolved. Between these boundaries the complete NASA lunar-module source model is displayed; after ascent the previous descent-stage derivative remains. The native and decoded model hashes, triangle/material/image preservation and reversible rendered transitions are checked. These checks do not establish physical shape or attitude accuracy. The default 18:00 UTC scene is after ascent. [NASA touchdown reconstruction](https://ntrs.nasa.gov/citations/19700014995) · [NASA chronology](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm)

PSEP and LRRR retain deployment bounded by the EVA interval. Their mapped positions now come from the retained LROC equipment layer, translated with the source LM to the explorer origin; positional covariance and absolute terrain alignment remain unvalidated. During that interval their deployed state is unknown; no exact deployment time is invented. Subsequent state records establish historical placement, not current instrument operation. [Apollo 11 mission report, table 3-I and lunar-surface activities](https://www.nasa.gov/wp-content/uploads/static/apollo50th/pdf/A11_MissionReport.pdf) · [State checks](../tools/check_history.mjs)

The orbital imagery is a later reference survey, disabled by default in Historical replay and available as an explicitly labelled overlay. Per-pixel acquisition times and a validated pre-landing artifact mask have not been recovered; suppressing the overlay avoids displaying known post-landing image content as historical ground appearance. Survey-derived elevations, repeated unregistered grain texture and procedural rocks remain, so this is not a reconstruction of pristine 1969 terrain. Visitor-generated footprints and their collision surface are confined to Sandbox. Historical photographs, control points and held-out camera views remain the appropriate next registration work.

## Apollo 11 surface equipment: source constraints and historical visibility

The TV camera, LRRR, PSEP and pre-ascent flag now have procedural geometry at their imported LROC anchors. The [equipment manifest](../data/models/apollo11-equipment/manifest.json) records every principal dimension and pose parameter with evidence class, source locator and explicit unknown uncertainty. Mission design dimensions, Smithsonian qualification hardware, published Pustynski–Jones photogrammetry and illustrative supports/materials remain distinct. The photogrammetric dimensions are model inputs, so agreement with those same values is a consistency check, not independent validation.

[Geometry checks](../tools/check_equipment.mjs) cover source dimensions, the 100-reflector count, solar-panel spans/tilt, finite geometry, placement and visibility. [Historical checks](../tools/check_history.mjs) preserve unresolved deployment throughout the conservative EVA interval. The flag remains recorded as left behind after ascent, but its uncertain pose suppresses the upright mesh. PSEP's dated cessation of response changes operation history without removing its hardware. Browser checks cover missing inputs, close desktop/mobile views and forward/reverse state transitions. Meshes follow every simulated frame even when textual clock updates are throttled.

An independent local registration, surveyed attitudes, material state, terrain contact and calibrated optical/seismic behavior remain unavailable. Shapes shown at modern epochs are reconstructions of deployment, not current observations. The [equipment guide](apollo11-equipment.html) and [technical note](apollo11-equipment.md) explain the scope. Future image fitting must reserve independent validation views and account for the ancestry of photogrammetric priors.

## Coordinate-frame correction to the original review

The review's approximately 0.165° rotation of local vertical over 5 km is geometric, but it is **not automatically an error in the rendered sky direction**. Terrain, lights and sky vectors already share a fixed Eagle tangent frame; rotating only the sky again would introduce inconsistency. The actual unresolved errors include finite-distance observer parallax, reference height and lunar frame realization. These need explicit observer transforms and multi-site comparisons against pinned ephemerides, not an extra ad hoc rotation. [Current common-frame geometry](../explorer/ephemeris.mjs) · [NAIF lunar frame definitions](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/fk/satellites/moon_de440_250416.tf)

## Observation-context verification

The validation plan also records the [NOAA capture](../data/environment/live/manifest.json) and [ARTEMIS P1 replay](../data/environment/replay-artemis.json) as spacecraft observation context. Exact-byte hashes, deterministic replay, browser/Python normalization agreement, native quality flags, timestamp selection, stale handling and last-good retention verify the ingestion path. Browser checks additionally exercise Now, Historical replay, Sandbox, evidence export and upstream failure. [Product and failure policy](observation-streams.md) · [Python checks](../tools/check_observations.py) · [Browser-adapter checks](../tools/check_observations.mjs)

These observations have their own spacecraft positions and acquisition epochs. No transport to Eagle or calibrated local response is applied. The two-minute ARTEMIS fixture supplies field and position, not plasma particle distributions; it cannot by itself calibrate a plasma model. Measurement uncertainties are absent from these extracts and remain unknown. Longer matched intervals, an explicit observation operator, transport uncertainty and separately reserved validation intervals are still required before claiming lunar-surface accuracy.

## Remaining release gates

The machine-readable plan leaves thermal radiance calibration, LADEE trajectory comparison, terrain cross-registration, full artifact deployment geometry and current surface-environment inference unresolved. For each, the next implementation should define the observation operator, import immutable fit and held-out products with native labels, record uncertainties and footprint/time matching, and publish residuals before assigning a scientific accuracy. Live upstream solar wind supplies dated environmental context; it does not by itself measure conditions at Eagle.
