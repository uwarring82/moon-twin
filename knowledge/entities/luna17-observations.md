# Lunokhod 1 observations

Composition and other instruments.

This reviewed lunar-site collection is a resource-retrieval prototype. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:0fab831e760bdb98137f7bd85107427fab76a455967f992386ede4d2eaa16ec8
Review baseline: e7cb90658def7eb18534c3ac0600f20d903b3d81

## Elemental composition from rover XRF

Claim ID: l17-elemental-composition

Abdrakhimov reports about 15 XRF measurements and describes the mare regolith composition as nearly constant: 20±3 - 22±2 wt.% Si, 9±1 - 12±1 wt.% Fe, 7±1 - 8±1 wt.% Al, <4 wt.% Ti, and <1 wt.% K. Basilevsky et al. (2015) instead summarize composition in mass % of oxides and report that only four stations had measurements of sufficient duration for good statistics.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Abdrakhimov quotes ± terms for Si, Fe and Al but does not define their statistical meaning in the excerpt.

### Limitations

- Elemental weight percentages are not directly comparable to oxide mass percentages.
- The measurement count and the count of stations with sufficiently long measurements are not the same quantity.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-abdrakhimov-2009-rifma.json](https://github.com/uwarring82/moon-twin/blob/e7cb90658def7eb18534c3ac0600f20d903b3d81/data/sites/luna-17/evidence/l17-abdrakhimov-2009-rifma.json); json-pointer: /excerpts/0/quote.
  SHA-256: 46533129979cee78e0afb11cf263d3f2c596450b04c466ffa7d24ee35e4bd6af
  Excerpt: The Lunokhod-1 XRF analyses in several places (about 15 measurements [1]) of studying area had shown that the mare regolith chemical composition was nearly constant: 20±3 - 22±2 wt.% Si, 9±1 - 12±1 wt.% Fe, 7±1 - 8±1 wt.% Al, <4 wt.% Ti, <1 wt.% K.
  Citation: Abdrakhimov, A. M. (2009). Re-examine Lunokhod sites: old and new geochemical data. 40th LPSC, abstract 2547.; excerpt locator: Introduction
  Source l17-abdrakhimov-2009-rifma: [LPSC 40 abstract 2547](https://www.lpi.usra.edu/meetings/lpsc2009/pdf/2547.pdf)
- qualifies: [data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json](https://github.com/uwarring82/moon-twin/blob/e7cb90658def7eb18534c3ac0600f20d903b3d81/data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json); json-pointer: /excerpts/8/quote.
  SHA-256: 10a007303a2a9bc36eaef1994251c0e27a90e608bf8e494c19b095f17091ee16
  Excerpt: Although this instrument made measurements at almost every traverse station, measurements of sufﬁcient duration to provide good statistics of the data were made at only four stations. The following chemical compositions were measured at four stations (recalculated in mass % of oxides): SiO2–36.4 to 51.4%, FeO–10.3 to 16.7%, CaO–8.4 to 12.6%, Al2O3–11.3 to 18.9%, TiO2-o6.7%, K2O- o1.2–2.4%.
  Citation: Basilevsky, A. T., Abdrakhimov, A. M., Head, J. W., Pieters, C. M., Wu, Y., Xiao, L. (2015). Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites, Northwest Mare Imbrium of the Moon. Planetary and Space Science 117, 385-400.; excerpt locator: Section 2.3
  Source l17-basilevsky-2015-geology: [Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites](http://www.geokhi.ru/Lists/List1/Attachments/6547/2015_Bas_ea_Geology_Lunokhod_1_Yutu_PSS_sm.pdf)

Related claim IDs: l17-oxide-composition, l17-primary-records-missing

## Oxide composition at four stations

Claim ID: l17-oxide-composition

Basilevsky et al. (2015) report results recalculated in mass % of oxides at four stations: SiO2 36.4 to 51.4%, FeO 10.3 to 16.7%, CaO 8.4 to 12.6%, and Al2O3 11.3 to 18.9%. Abdrakhimov describes the elemental composition as nearly constant, using elemental wt.% rather than oxide mass %.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; Reviewed summary of the cited publications; no validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Basilevsky et al. note low measurement accuracies, especially for Lunokhod 1, but allow that compositional differences from returned samples may be real.

### Limitations

- Only four stations had measurements long enough for good statistics.
- The TiO2 and K2O entries have ambiguous notation in the excerpt and are not transcribed here.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json](https://github.com/uwarring82/moon-twin/blob/e7cb90658def7eb18534c3ac0600f20d903b3d81/data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json); json-pointer: /excerpts/8/quote.
  SHA-256: 10a007303a2a9bc36eaef1994251c0e27a90e608bf8e494c19b095f17091ee16
  Excerpt: Although this instrument made measurements at almost every traverse station, measurements of sufﬁcient duration to provide good statistics of the data were made at only four stations. The following chemical compositions were measured at four stations (recalculated in mass % of oxides): SiO2–36.4 to 51.4%, FeO–10.3 to 16.7%, CaO–8.4 to 12.6%, Al2O3–11.3 to 18.9%, TiO2-o6.7%, K2O- o1.2–2.4%.
  Citation: Basilevsky, A. T., Abdrakhimov, A. M., Head, J. W., Pieters, C. M., Wu, Y., Xiao, L. (2015). Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites, Northwest Mare Imbrium of the Moon. Planetary and Space Science 117, 385-400.; excerpt locator: Section 2.3
  Source l17-basilevsky-2015-geology: [Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites](http://www.geokhi.ru/Lists/List1/Attachments/6547/2015_Bas_ea_Geology_Lunokhod_1_Yutu_PSS_sm.pdf)
- qualifies: [data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json](https://github.com/uwarring82/moon-twin/blob/e7cb90658def7eb18534c3ac0600f20d903b3d81/data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json); json-pointer: /excerpts/9/quote.
  SHA-256: 10a007303a2a9bc36eaef1994251c0e27a90e608bf8e494c19b095f17091ee16
  Excerpt: This could be partly due to low measurement accuracies, especially in the case of Lunokhod 1, but may also represent real variations in the composition of the surface materials compared to returned lunar samples.
  Citation: Basilevsky, A. T., Abdrakhimov, A. M., Head, J. W., Pieters, C. M., Wu, Y., Xiao, L. (2015). Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites, Northwest Mare Imbrium of the Moon. Planetary and Space Science 117, 385-400.; excerpt locator: Abstract
  Source l17-basilevsky-2015-geology: [Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites](http://www.geokhi.ru/Lists/List1/Attachments/6547/2015_Bas_ea_Geology_Lunokhod_1_Yutu_PSS_sm.pdf)
- qualifies: [data/sites/luna-17/evidence/l17-abdrakhimov-2009-rifma.json](https://github.com/uwarring82/moon-twin/blob/e7cb90658def7eb18534c3ac0600f20d903b3d81/data/sites/luna-17/evidence/l17-abdrakhimov-2009-rifma.json); json-pointer: /excerpts/0/quote.
  SHA-256: 46533129979cee78e0afb11cf263d3f2c596450b04c466ffa7d24ee35e4bd6af
  Excerpt: The Lunokhod-1 XRF analyses in several places (about 15 measurements [1]) of studying area had shown that the mare regolith chemical composition was nearly constant: 20±3 - 22±2 wt.% Si, 9±1 - 12±1 wt.% Fe, 7±1 - 8±1 wt.% Al, <4 wt.% Ti, <1 wt.% K.
  Citation: Abdrakhimov, A. M. (2009). Re-examine Lunokhod sites: old and new geochemical data. 40th LPSC, abstract 2547.; excerpt locator: Introduction
  Source l17-abdrakhimov-2009-rifma: [LPSC 40 abstract 2547](https://www.lpi.usra.edu/meetings/lpsc2009/pdf/2547.pdf)

Related claim IDs: l17-elemental-composition, l17-primary-records-missing
