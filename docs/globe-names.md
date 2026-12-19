# Moon Twin · Lunar surface labels

The 72 labels use the [Gazetteer of Planetary Nomenclature](https://planetarynames.wr.usgs.gov/Page/MOON/target), maintained by USGS Astrogeology for the International Astronomical Union (IAU) Working Group for Planetary System Nomenclature. Each record links to its individual Gazetteer entry.

## Selection

The set covers 40 locations on the mean near side and 32 on the far side, including Peary near the north pole and Shackleton near the south pole. It includes 42 craters, 15 maria, one oceanus, five mountains or mountain ranges, three valleys, three rilles or rille systems, two sinūs and one escarpment. Points mark feature centres. The [IAU naming rules](https://planetarynames.wr.usgs.gov/Page/Rules) distinguish surface features from geophysical basins. Mare Orientale and Mare Imbrium label the corresponding maria. Schrödinger and Hertzsprung use their approved crater names.

## Data

The source is the [Moon centre points archive](https://asc-planetarynames-data.s3.us-west-2.amazonaws.com/MOON_nomenclature_center_pts.zip) from the [USGS GIS downloads](https://planetarynames.wr.usgs.gov/GIS_Downloads), retrieved 19 December 2026. Its 18 December table contains 9,087 records. The archive SHA-256 is `24a552c8d3471a4beed95d860884aab0329e26144a70059f8b9a7fefbf5f38e5`.

Only records with `approval` equal to `Adopted by IAU` were selected. The coordinates come from `center_lat` and `center_lon` in the LOLA 2011 control system. Latitude is planetocentric, positive north. Longitude increases eastward and is wrapped into [−180°, 180°). Both are rounded to 0.01°. The `angle` field is a visual text rotation in degrees. All features use `sea: false` because lunar maria are dry terrain.

## Language

All five locales preserve the spelling and diacritics of the approved international name under IAU rule 6. The interface adds a generic crater descriptor in English, German, French, Spanish or Simplified Chinese. Features with an existing Latin descriptor, such as Mare Tranquillitatis and Rima Hadley, keep that name in all five languages.
