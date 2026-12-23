# Luna 17 limits

Disagreements, missing data and what is not known.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:91cee802279069400581d5a608ce56b3faa4d4319542cc55a4d175e702cdbc34
Default source revision: db265cd6a73c766c51ef8e8aa4eb68419fd29709

## Lost metadata; primary readings not packaged

Claim ID: l17-primary-records-missing

Independent human review is pending.

Kozlova et al. report that supplementary information, including timing information and exterior orientation parameters, was lost. The excerpts give a count of 537 PrOP cycles and composition ranges from four stations, but do not supply the individual PrOP readings or station-resolved composition measurements.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The excerpts do not establish which primary instrument records survive outside the quoted material.

### Limitations

- Reported loss of supplementary metadata does not imply loss of all primary data.
- The quoted summaries cannot substitute for individual readings.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-kozlova-2014-panoramas.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-kozlova-2014-panoramas.json); json-pointer: /excerpts/1/quote.
  SHA-256: 9263e4267eb8b8361dd197fd3c04eb6a4fa9d1b51df9a89994cd435d3c95a5ed
  Excerpt: Unfortunately, a lot of supplementary information about the missions, the rovers and their instrumentation is lost, which includes timing information and exterior orientation parameters.
  Citation: Kozlova, N. A., Zubarev, A. E., Karachevtseva, I. P., Nadezhdina, I. E., Kokhanov, A. A., Patraty, V. D., Mitrokhina, L. A., Oberst, J. (2014). Some aspects of modern photogrammetric image processing of Soviet Lunokhod panoramas and their implementation for new studies of lunar surface. ISPRS Archives XL-4, 121-126.; excerpt locator: Abstract
  Source l17-kozlova-2014-panoramas: [ISPRS Archives XL-4, 121-126](https://isprs-archives.copernicus.org/articles/XL-4/121/2014/isprsarchives-XL-4-121-2014.pdf)
- supports: [data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json); json-pointer: /excerpts/2/quote.
  SHA-256: 61afd0ddb08122677f5779c55988c3892e8181d7151bacbf11c85ec1738e2a49
  Excerpt: По трассе движения Лунохода-1 измерения проводились через каждые 15–30 м пути, а общее количество циклов измерений составило 537 (Леонович и др., 1978).
  Citation: Базилевский А. Т., Маленков М. И., Волов В. А., Абдрахимов А. М., Козлова Н. А., Зубарев А. Э., Надеждина И. Е. (2021). Оценка прочности лунного грунта по глубине колеи колес луноходов. Астрономический вестник 55(4), 291-315.; excerpt locator: Section comparing with PrOP, after Fig. 11
  Source l17-basilevsky-2021-track-strength: [Оценка прочности лунного грунта по глубине колеи колес луноходов](https://sciencejournals.ru/view-article/?j=astvest&y=2021&v=55&n=4&a=AstVest2104001Bazilevskii)
- supports: [data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json); json-pointer: /excerpts/8/quote.
  SHA-256: d2ddb355002a6a2a52590d8a28a51ba934d0d667e93cb014494f2c53bda24eb9
  Excerpt: Although this instrument made measurements at almost every traverse station, measurements of sufﬁcient duration to provide good statistics of the data were made at only four stations. The following chemical compositions were measured at four stations (recalculated in mass % of oxides): SiO2–36.4 to 51.4%, FeO–10.3 to 16.7%, CaO–8.4 to 12.6%, Al2O3–11.3 to 18.9%, TiO2-o6.7%, K2O- o1.2–2.4%.
  Citation: Basilevsky, A. T., Abdrakhimov, A. M., Head, J. W., Pieters, C. M., Wu, Y., Xiao, L. (2015). Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites, Northwest Mare Imbrium of the Moon. Planetary and Space Science 117, 385-400.; excerpt locator: Section 2.3
  Source l17-basilevsky-2015-geology: [Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites](https://doi.org/10.1016/j.pss.2015.08.006)

Related claim IDs: l17-registration-unknown, l17-probe-coverage, l17-oxide-composition

## Registration between products is unspecified

Claim ID: l17-registration-unknown

Independent human review is pending.

The LROC coordinate table uses the mean Earth/polar axis (ME) system and quotes ±15 m orbital position uncertainty, while Murphy et al. quote one-sigma ranging solution errors of (0.026, 0.030, 0.025) meters in east, north and vertical. The excerpts do not provide a registration transform or residuals linking the orbital products, traverse map and laser-ranging solution.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The uncertainty of alignment between the products is not stated in the excerpts.

### Limitations

- Orbital position uncertainty and laser-ranging solution errors are not estimates of map-to-ranging alignment.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-lroc-2016-coordinates.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-lroc-2016-coordinates.json); json-pointer: /excerpts/0/quote.
  SHA-256: 4f2e8bebea1a24a1c44af389c83e37e9b4701b83e3218e9b95e68ff292e524a6
  Excerpt: The following table lists latitude and longitude coordinates in the mean Earth/polar axis (ME) coordinate system
  Citation: LROC Science Operations Team (2016). LROC Coordinates of Robotic Spacecraft (Coordinates of Lunar Anthropogenic Targets), 28 July 2016. Arizona State University.; excerpt locator: Introductory text
  Source l17-lroc-2016-coordinates: [2016_LROC_Coordinates_of_Robotic_Spacecraft.pdf](https://lroc.im-ldi.com/data/support/downloads/2016_LROC_Coordinates_of_Robotic_Spacecraft.pdf)
- supports: [data/sites/luna-17/evidence/l17-lroc-2016-coordinates.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-lroc-2016-coordinates.json); json-pointer: /excerpts/1/quote.
  SHA-256: 4f2e8bebea1a24a1c44af389c83e37e9b4701b83e3218e9b95e68ff292e524a6
  Excerpt: The LRO spacecraft position was provided by the latest cross-over corrected spacecraft positioning kernels provided by the LRO LOLA team, with an orbital position uncertainty of ±15 m.
  Citation: LROC Science Operations Team (2016). LROC Coordinates of Robotic Spacecraft (Coordinates of Lunar Anthropogenic Targets), 28 July 2016. Arizona State University.; excerpt locator: Introductory text
  Source l17-lroc-2016-coordinates: [2016_LROC_Coordinates_of_Robotic_Spacecraft.pdf](https://lroc.im-ldi.com/data/support/downloads/2016_LROC_Coordinates_of_Robotic_Spacecraft.pdf)
- supports: [data/sites/luna-17/evidence/l17-murphy-2011-reflector.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-murphy-2011-reflector.json); json-pointer: /excerpts/4/quote.
  SHA-256: ce605d7b18a0ee84ae8ae70bbf8963dc17bf45eb7fcf94f70419e72bedd3745f
  Excerpt: Using all 13 observations in Table 2, we find a position solution with one-sigma errors in the east, north and vertical directions of (0.026, 0.030, 0.025) meters, respectively.
  Citation: Murphy, T. W., Jr., Adelberger, E. G., Battat, J. B. R., Hoyle, C. D., Johnson, N. H., McMillan, R. J., Michelsen, E. L., Stubbs, C. W., Swanson, H. E. (2011). Laser ranging to the lost Lunokhod 1 reflector. Icarus 211, 1103-1108 (text retrieved: arXiv:1009.5720v2).; excerpt locator: Section 3
  Source l17-murphy-2011-reflector: [Laser Ranging to the Lost Lunokhod 1 Reflector](https://arxiv.org/pdf/1009.5720)
- qualifies: [data/sites/luna-17/evidence/l17-gusakova-2012-traverse.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-gusakova-2012-traverse.json); json-pointer: /excerpts/0/quote.
  SHA-256: 71f53051c36700362700be946fb1535445c313a1039f3678db49066deec8fbf2
  Excerpt: We used high resolution Digital Elevation Model (DEM) and orthoimage from photogrammetric processing of Lunar Reconnaissance Orbiter Camera (LROC) Narrow Angle Camera (NAC) stereo images [2] with a spatial resolution of 0.5 m/pixel (M150749234, M150756018).
  Citation: Gusakova, E., Karachevtseva, I., Shingareva, K., Oberst, J., Peters, O., Wählisch, M., Robinson, M. S. (2012). Mapping and GIS-analyses of the Lunokhod-1 landing site. 43rd LPSC, abstract 1750.; excerpt locator: Sources
  Source l17-gusakova-2012-traverse: [LPSC 43 abstract 1750](https://www.lpi.usra.edu/meetings/lpsc2012/pdf/1750.pdf)
- qualifies: [data/sites/luna-17/evidence/l17-kozlova-2014-panoramas.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-kozlova-2014-panoramas.json); json-pointer: /excerpts/1/quote.
  SHA-256: 9263e4267eb8b8361dd197fd3c04eb6a4fa9d1b51df9a89994cd435d3c95a5ed
  Excerpt: Unfortunately, a lot of supplementary information about the missions, the rovers and their instrumentation is lost, which includes timing information and exterior orientation parameters.
  Citation: Kozlova, N. A., Zubarev, A. E., Karachevtseva, I. P., Nadezhdina, I. E., Kokhanov, A. A., Patraty, V. D., Mitrokhina, L. A., Oberst, J. (2014). Some aspects of modern photogrammetric image processing of Soviet Lunokhod panoramas and their implementation for new studies of lunar surface. ISPRS Archives XL-4, 121-126.; excerpt locator: Abstract
  Source l17-kozlova-2014-panoramas: [ISPRS Archives XL-4, 121-126](https://isprs-archives.copernicus.org/articles/XL-4/121/2014/isprsarchives-XL-4-121-2014.pdf)

Related claim IDs: l17-lander-position, l17-reflector-position-solution, l17-track-gaps

## Unresolved wheel-track segments

Claim ID: l17-track-gaps

Independent human review is pending.

Gusakova et al. identified about 99% of the wheel tracks in their orthoimage. A DLR-hosted conference paper by Karachevtseva et al. likewise reports about 99% of the traverse identified and says about 1% (150 m) could not be identified because those parts were in shadow in the image used; it adds that in other places the rover perhaps left no footprints. The excerpts do not say where the unidentified segments lie.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Coverage figures are approximate; the stated 1% and 150 m do not match exactly (150 m is about 1.6% of 9.5 km), and gap locations are not given.

### Limitations

- High reported visibility does not establish an uninterrupted mapped traverse.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-gusakova-2012-traverse.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-gusakova-2012-traverse.json); json-pointer: /excerpts/1/quote.
  SHA-256: 71f53051c36700362700be946fb1535445c313a1039f3678db49066deec8fbf2
  Excerpt: We identified about 99% of the Lunokhod’s wheel tracks in the orthoimage, which we determined to be 9.5 km long.
  Citation: Gusakova, E., Karachevtseva, I., Shingareva, K., Oberst, J., Peters, O., Wählisch, M., Robinson, M. S. (2012). Mapping and GIS-analyses of the Lunokhod-1 landing site. 43rd LPSC, abstract 1750.; excerpt locator: GIS-analyses
  Source l17-gusakova-2012-traverse: [LPSC 43 abstract 1750](https://www.lpi.usra.edu/meetings/lpsc2012/pdf/1750.pdf)
- supports: [data/sites/luna-17/evidence/l17-karachevtseva-dlr-traverse.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-karachevtseva-dlr-traverse.json); json-pointer: /excerpts/0/quote.
  SHA-256: 2ace2e994b141aacda39edbaf76e48ad63ed5cd790bdabe4bcabca4f5fabeb95
  Excerpt: We identified about 99% of the Lunokhod’s traverse, which is approx. 9.5 km long, as measured in the GIS.
  Citation: Karachevtseva, I. P., Peters, O., Oberst, J. et al. Analyses of the Lunokhod-1 Landing Site and Rover Traverse using LROC images, high resolution DEMs, and Geographical Information Systems (GIS). DLR elib 72994 (author conference paper).; excerpt locator: Lunokhod-1 area mapping and geoanalyses
  Source l17-karachevtseva-dlr-traverse: [conference paper, DLR elib 72994](https://elib.dlr.de/72994/1/Paper_Lunokhod-1_(MIIGAiK)_LastEdition.doc)
- supports: [data/sites/luna-17/evidence/l17-karachevtseva-dlr-traverse.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-karachevtseva-dlr-traverse.json); json-pointer: /excerpts/1/quote.
  SHA-256: 2ace2e994b141aacda39edbaf76e48ad63ed5cd790bdabe4bcabca4f5fabeb95
  Excerpt: About 1% segments of the traverse (150 m) could not be identified as these parts of the traverse was in shadow in the image we used. In other places, the rover perhaps did not leave footprints due to properties of the soil [1].
  Citation: Karachevtseva, I. P., Peters, O., Oberst, J. et al. Analyses of the Lunokhod-1 Landing Site and Rover Traverse using LROC images, high resolution DEMs, and Geographical Information Systems (GIS). DLR elib 72994 (author conference paper).; excerpt locator: Lunokhod-1 area mapping and geoanalyses
  Source l17-karachevtseva-dlr-traverse: [conference paper, DLR elib 72994](https://elib.dlr.de/72994/1/Paper_Lunokhod-1_(MIIGAiK)_LastEdition.doc)

Related claim IDs: l17-traverse-lengths, l17-registration-unknown
