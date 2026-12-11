# The Moon in the Solar System

Open [Moon Twin’s atlas](../atlas.html) locally to explore the Solar System or replay the Artemis I lunar flyby. Its embedded Moon and Solar System scenes use NASA’s hosted Eyes viewer. The flyby link opens the historical scene on NASA’s site. Use Moon Trek to inspect lunar features, map layers, elevation profiles and polar regions. Both viewers require internet access. [NASA’s Eyes embed guide](https://science.nasa.gov/eyes/museums/) · [Moon Trek](https://trek.nasa.gov/moon/)

## Inputs for a world engine

| Driver | Data and conventions | Physical effect |
| --- | --- | --- |
| Body states | The bundled Horizons snapshot has Sun (10), Mercury (199), Venus (299), Earth (399), Moon (301) and Mars through Neptune system barycentres (4–8). Geometric positions and velocities share the Solar System barycentre, equatorial ICRF axes, kilometres, km/s and a TDB epoch. | Subtract two positions at the same epoch for a relative geometric vector. Apparent sky directions require a light-time convention. [Horizons API](https://ssd-api.jpl.nasa.gov/doc/horizons.html) |
| Orientation and clocks | For a time series, take a matching SPK, lunar binary PCK and frame kernel. For example, DE440, `moon_pa_de440_200625.bpc` and `moon_de440_250416.tf`. Convert UTC with a leap-seconds kernel. | Rotate inertial vectors into the lunar map frame before computing subsolar or sub-Earth coordinates. Record the DE421 map realization or the appropriate transformed frame. [NAIF kernels](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/) · [Lunar frame definitions](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/fk/satellites/moon_de440_250416.tf) |
| Sunlight, Earth shadow and heating | Use finite solar and terrestrial disks, a local surface normal and terrain horizon. TSIS-1/TIM provides irradiance in W/m² normalized to 1 au. | Scale irradiance by the squared ratio of 1 au to Sun–Moon distance. Apply visible solar fraction and surface incidence before solving heat flow. Polar terrain can shadow a site while the rest of the Moon is sunlit. [TSIS-1 data](https://lasp.colorado.edu/tsis/data/tsi-data/) · [Polar illumination maps](https://pgda.gsfc.nasa.gov/products/69) |
| Earth and solar tides | Third-body forcing is the difference between the external acceleration of the local point and that of the Moon’s centre. | A deformable Moon needs a frequency-dependent response and phase lag. Static GRAIL coefficients alone describe a fixed field. [Lunar tidal response](https://doi.org/10.1002/2014JE004755) |
| Solar wind and terrestrial magnetotail | High-resolution OMNI combines and shifts upstream magnetic field and plasma observations to Earth’s bow-shock nose. ARTEMIS P1/P2 sample near the Moon along their tracks. Retain the native vector frame, observation time, density, velocity, field and quality flags. | Condition exposure on the Moon’s position in solar wind, wake or magnetotail. Spacecraft altitude and cadence limit interpolation to a surface site. [OMNI](https://omniweb.gsfc.nasa.gov/html/ow_data.html) · [Near-Moon field and plasma](https://spdf.gsfc.nasa.gov/research/lunasox/Data_browser.html) |
| Radiation and impacts | LRO CRaTER measures energy deposited in its detectors. NASA MEM models sporadic meteoroid flux and speed conditional on trajectory, mass threshold and orientation. | Surface exposure requires geometry and shielding. Particle impacts drive ejecta and long-term regolith turnover. [CRaTER](https://pds-ppi.igpp.ucla.edu/mission/LUNAR_RECONNAISSANCE_ORBITER) · [MEM](https://www.nasa.gov/meteoroid-environment-office/meteoroid-engineering-model-mem/) |

## An eclipse as a geometry check

At 07:00 TDB on 14 March 2025, the ten Horizons queries used the same epoch. The Moon-to-Earth distance is about 401,506 km, and the Moon-to-Sun distance is about 149.13 million km. From the Moon’s centre the two geometric directions differ by about 0.316°. Earth’s angular radius at this distance is about 0.91°, large enough to cover the Sun’s roughly 0.27° radius at this separation. The independent NASA catalogue records a total lunar eclipse on this date. Exact contact timings would also require a site, light-time treatment and shadow model. [Stored state and exact queries](../data/environment/solar-system.json) · [NASA eclipse catalogue](https://eclipse.gsfc.nasa.gov/lunar.html)

```sh
python3 moon.py environment
python3 tools/horizons_snapshot.py --out /tmp/solar-system-new.json
```

The first command works offline. The second queries JPL serially for the same TDB Julian date. Each record retains the ephemeris name returned by Horizons. Future service revisions may change the last digits. A world with a running clock needs multiple states or a SPICE kernel spanning the simulation.

## Building on NASA’s atlas and map services

The atlas embeds the Moon and Solar System overview using NASA’s documented website integration. Keep a direct link available when WebGL or embedding is unavailable. Use the NASA 3D Resources catalogue for downloadable models and retain product-specific credits. [NASA embed examples](https://science.nasa.gov/eyes/museums/) · [NASA 3D Resources](https://science.nasa.gov/3d-resources/)

For a lunar map renderer, the verified equirectangular Moon Trek layer is `LRO_WAC_Mosaic_Global_303ppd_v02`. Its capabilities advertise JPEG, style `default`, matrix set `default028mm` and CRS `EPSG:104903`. The level-zero row 0, column 0 request returns a 256 × 256 image. Read the advertised projection, matrix extents and ResourceURL before requesting tiles. The numeric elevations used by Moon Twin come from the PDS LOLA grid. [WMTS capabilities](https://trek.nasa.gov/tiles/Moon/EQ/LRO_WAC_Mosaic_Global_303ppd_v02/1.0.0/WMTSCapabilities.xml) · [Example tile](https://trek.nasa.gov/tiles/Moon/EQ/LRO_WAC_Mosaic_Global_303ppd_v02/1.0.0/default/default028mm/0/0/0.jpg) · [Treks service documentation](https://trek.nasa.gov/tiles/apidoc/trekAPI.html?body=moon)

## Observations near the eclipse

The bundled OMNI sample covers 06:58 and 06:59 UTC. The bow-shock-nose product reports flow speeds of 507.5 and 518.7 km/s and proton densities of 5.19 and 5.46 cm⁻³. Its three magnetic-field components use geocentric solar ecliptic (GSE) axes. Keep this location and the UTC sample interval alongside the TDB ephemeris epoch. [Original HAPI response](../data/environment/solar-wind.json)

The March TSIS-1 daily file gives 1,362.7667 W/m² at 1 au on 13 March. The 14 March row has zeros for both irradiance and all uncertainty fields. Mask that row when estimating solar input. The lunar eclipse cannot extinguish incident sunlight at the irradiance monitor at Earth. [Daily measurements](../data/environment/irradiance-2025-03.csv) · [Retrieval queries and file hashes](../data/environment/observations.json)
