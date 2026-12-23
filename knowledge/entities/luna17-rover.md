# Lunokhod 1

Traverse, position and laser reflector.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:e0b1878287fa74885f43b47a91039283e4683dbfcf799e5ce1e73cc6103d424d
Default source revision: db265cd6a73c766c51ef8e8aa4eb68419fd29709

## Reflector brightness depends on illumination

Claim ID: l17-reflector-brightness

Independent human review is pending.

Murphy et al. report that the Lunokhod 1 reflector is approximately four times as bright as Lunokhod 2's when both are in the dark. When the Lunokhod 1 reflector is illuminated, its brightness is comparable to that of Lunokhod 2's in the dark.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The ratio is approximate, and the illuminated comparison is qualitative.

### Limitations

- The dark-to-dark brightness ratio does not apply to the illuminated comparison.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-murphy-2011-reflector.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-murphy-2011-reflector.json); json-pointer: /excerpts/7/quote.
  SHA-256: ce605d7b18a0ee84ae8ae70bbf8963dc17bf45eb7fcf94f70419e72bedd3745f
  Excerpt: We find that L1 is approximately four times as bright as L2 when both reflectors are in the dark, and when L1 is illuminated its brightness is comparable to that of L2 in the dark.
  Citation: Murphy, T. W., Jr., Adelberger, E. G., Battat, J. B. R., Hoyle, C. D., Johnson, N. H., McMillan, R. J., Michelsen, E. L., Stubbs, C. W., Swanson, H. E. (2011). Laser ranging to the lost Lunokhod 1 reflector. Icarus 211, 1103-1108 (text retrieved: arXiv:1009.5720v2).; excerpt locator: Section 4
  Source l17-murphy-2011-reflector: [Laser Ranging to the Lost Lunokhod 1 Reflector](https://arxiv.org/pdf/1009.5720)

Related claim IDs: l17-reflector-recovery

## Laser-ranging position precision

Claim ID: l17-reflector-position-solution

Independent human review is pending.

Using all 13 observations, Murphy et al. obtained a position solution with one-sigma east, north and vertical errors of (0.026, 0.030, 0.025) meters, respectively. Murphy's 2013 review says the position was off from the earlier working estimate by 5 km and from the LRO-provided coordinates by 100 m, and that it has since been refined to the centimeter level.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The directional errors are one-sigma errors of the ranging solution.

### Limitations

- The ranging errors do not specify registration accuracy for the traverse map.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-murphy-2011-reflector.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-murphy-2011-reflector.json); json-pointer: /excerpts/4/quote.
  SHA-256: ce605d7b18a0ee84ae8ae70bbf8963dc17bf45eb7fcf94f70419e72bedd3745f
  Excerpt: Using all 13 observations in Table 2, we find a position solution with one-sigma errors in the east, north and vertical directions of (0.026, 0.030, 0.025) meters, respectively.
  Citation: Murphy, T. W., Jr., Adelberger, E. G., Battat, J. B. R., Hoyle, C. D., Johnson, N. H., McMillan, R. J., Michelsen, E. L., Stubbs, C. W., Swanson, H. E. (2011). Laser ranging to the lost Lunokhod 1 reflector. Icarus 211, 1103-1108 (text retrieved: arXiv:1009.5720v2).; excerpt locator: Section 3
  Source l17-murphy-2011-reflector: [Laser Ranging to the Lost Lunokhod 1 Reflector](https://arxiv.org/pdf/1009.5720)
- supports: [data/sites/luna-17/evidence/l17-murphy-2013-llr-review.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-murphy-2013-llr-review.json); json-pointer: /excerpts/0/quote.
  SHA-256: ef82153ab32ee94900ae3de2b06b496442c4b059ebf6c89f1a7467cd3d4a9a84
  Excerpt: Since this time, the position—off from the earlier working estimate by 5 km, and off from the LRO-provided coordinates by 100 m—has been refined to the centimeter level [75].
  Citation: Murphy, T. W., Jr. (2013). Lunar laser ranging: the millimeter challenge. Reports on Progress in Physics 76, 076901 (text retrieved: arXiv:1309.6294v1).; excerpt locator: Section 4.1
  Source l17-murphy-2013-llr-review: [Lunar Laser Ranging: The Millimeter Challenge](https://arxiv.org/pdf/1309.6294)

Related claim IDs: l17-reflector-recovery, l17-registration-unknown

## Orbital identification and laser recovery

Claim ID: l17-reflector-recovery

Independent human review is pending.

Murphy et al. report that orbital images identified Lunokhod 1 in March of 2010 with coordinate uncertainties of about 100 m. The first favorable observation, on 2010 April 22, yielded a laser return 270 ns later than predicted. Plescia et al. report that the recovery used the LROC team's coordinates. The 270 ns round-trip delay corresponds to about 40 m of additional one-way range, calculated by multiplying the delay by the speed of light and dividing by two.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Murphy et al. quote about 100 m for the image-derived coordinates and do not quote an uncertainty on the 270 ns offset in the excerpt.

### Limitations

- The timing offset is relative to the prediction for that observation.
- The range difference is smaller than the approximate position uncertainty from imagery. A line-of-sight range difference alone cannot determine a position in three dimensions.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-murphy-2011-reflector.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-murphy-2011-reflector.json); json-pointer: /excerpts/0/quote.
  SHA-256: ce605d7b18a0ee84ae8ae70bbf8963dc17bf45eb7fcf94f70419e72bedd3745f
  Excerpt: was, therefore, effectively lost until March of 2010 when images from the Lunar Reconnaissance Orbiter (LRO) provided a positive identification of the rover and determined its coordinates with uncertainties of about 100 m.
  Citation: Murphy, T. W., Jr., Adelberger, E. G., Battat, J. B. R., Hoyle, C. D., Johnson, N. H., McMillan, R. J., Michelsen, E. L., Stubbs, C. W., Swanson, H. E. (2011). Laser ranging to the lost Lunokhod 1 reflector. Icarus 211, 1103-1108 (text retrieved: arXiv:1009.5720v2).; excerpt locator: Abstract
  Source l17-murphy-2011-reflector: [Laser Ranging to the Lost Lunokhod 1 Reflector](https://arxiv.org/pdf/1009.5720)
- supports: [data/sites/luna-17/evidence/l17-murphy-2011-reflector.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-murphy-2011-reflector.json); json-pointer: /excerpts/3/quote.
  SHA-256: ce605d7b18a0ee84ae8ae70bbf8963dc17bf45eb7fcf94f70419e72bedd3745f
  Excerpt: The first available favorable observing time on 2010 April 22 yielded immediate results, revealing a return that appeared 270 ns later than our prediction.
  Citation: Murphy, T. W., Jr., Adelberger, E. G., Battat, J. B. R., Hoyle, C. D., Johnson, N. H., McMillan, R. J., Michelsen, E. L., Stubbs, C. W., Swanson, H. E. (2011). Laser ranging to the lost Lunokhod 1 reflector. Icarus 211, 1103-1108 (text retrieved: arXiv:1009.5720v2).; excerpt locator: Section 1
  Source l17-murphy-2011-reflector: [Laser Ranging to the Lost Lunokhod 1 Reflector](https://arxiv.org/pdf/1009.5720)
- supports: [data/sites/luna-17/evidence/l17-plescia-2010-site-context.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-plescia-2010-site-context.json); json-pointer: /excerpts/1/quote.
  SHA-256: de302815daf275f44fc9f73e258d55a925bd6aa38dcfc4adb50339abce3eebac
  Excerpt: using the coordinated provide by the LROC instrument team, the rover was recovered on 22 April 2010 using the Apache Point Observatory Lunar Laser Ranging Operation (APOLLO) in New Mexico by one of us (Tom Murphy).
  Citation: Plescia, J. B., Robinson, M. S., Murphy, T., Jolliff, B., Lawrence, S. (2010). Context of robotic lander, rover, and sample return sites on the Moon: imaging with LROC. EPSC Abstracts 5, EPSC2010-724.; excerpt locator: Section 2 (page 1, as extracted)
  Source l17-plescia-2010-site-context: [EPSC2010-724](https://meetingorganizer.copernicus.org/EPSC2010/EPSC2010-724.pdf)

Related claim IDs: l17-reflector-position-solution, l17-registration-unknown

## Published traverse lengths differ

Claim ID: l17-traverse-lengths

Independent human review is pending.

Basilevsky et al. (2015) give 9436 m for the route, Gusakova et al. give 9.5 km for the tracks identified in the orthoimage, and Karachevtseva et al. give 9.9 km for the entire traverse during 11 lunar days; Basilevsky et al. (2021) also quote 9.9 km. Plescia et al. give 10540 m over 322 days, whereas Abdrakhimov gives about 9 kilometers over 10 months. Johnson and Carrier cite an announcement of a 9200 meter closed-loop traverse during 6 months of lunar operations. A DLR-hosted conference paper by Karachevtseva et al. gives approx. 9.5 km as measured in the GIS, which differs from the 9.9 km in the later Karachevtseva et al. source.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Karachevtseva et al. report that their GIS result differs from mission-era measurements by ∼0.5 km.

### Limitations

- The accounts refer to different durations or describe the mapped and traversed distances differently.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2015-geology.json); json-pointer: /excerpts/1/quote.
  SHA-256: d2ddb355002a6a2a52590d8a28a51ba934d0d667e93cb014494f2c53bda24eb9
  Excerpt: The Luna 17 landing site coordinates are 38.24°N, 35.00°W, and the coordinates of the ending position of Lunokhod 1 are 38.32°N, 35.01°W (determined from the map of Shingareva et al., 2012). The total length of the Lunokhod 1 route was 9436 m
  Citation: Basilevsky, A. T., Abdrakhimov, A. M., Head, J. W., Pieters, C. M., Wu, Y., Xiao, L. (2015). Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites, Northwest Mare Imbrium of the Moon. Planetary and Space Science 117, 385-400.; excerpt locator: Section 2
  Source l17-basilevsky-2015-geology: [Geologic characteristics of the Luna 17/Lunokhod 1 and Chang'E-3/Yutu landing sites](https://doi.org/10.1016/j.pss.2015.08.006)
- supports: [data/sites/luna-17/evidence/l17-gusakova-2012-traverse.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-gusakova-2012-traverse.json); json-pointer: /excerpts/1/quote.
  SHA-256: 71f53051c36700362700be946fb1535445c313a1039f3678db49066deec8fbf2
  Excerpt: We identified about 99% of the Lunokhod’s wheel tracks in the orthoimage, which we determined to be 9.5 km long.
  Citation: Gusakova, E., Karachevtseva, I., Shingareva, K., Oberst, J., Peters, O., Wählisch, M., Robinson, M. S. (2012). Mapping and GIS-analyses of the Lunokhod-1 landing site. 43rd LPSC, abstract 1750.; excerpt locator: GIS-analyses
  Source l17-gusakova-2012-traverse: [LPSC 43 abstract 1750](https://www.lpi.usra.edu/meetings/lpsc2012/pdf/1750.pdf)
- supports: [data/sites/luna-17/evidence/l17-karachevtseva-2017-traverse.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-karachevtseva-2017-traverse.json); json-pointer: /excerpts/0/quote.
  SHA-256: 815613456946e9fe6197f67010e81636b6c5036b8216f25266c31dd85fd37af2
  Excerpt: In contrast, the entire Lunokhod-1 traverse during 11 lunar days was 9.9 km as derived from recent GIS-measurements (Karachevtseva et al., 2013), which also differ from the measurements at the time of the mission by ∼0.5 km.
  Citation: Karachevtseva, I. P., Kozlova, N. A., Kokhanov, A. A., Zubarev, A. E., Nadezhdina, I. E., et al. (2017). Cartography of the Luna-21 landing site and Lunokhod-2 traverse area based on Lunar Reconnaissance Orbiter Camera images and surface archive TV-panoramas. Icarus 283, 104-121.; excerpt locator: p. 119, traverse discussion
  Source l17-karachevtseva-2017-traverse: [Cartography of the Luna-21 landing site and Lunokhod-2 traverse area](https://doi.org/10.1016/j.icarus.2016.05.021)
- supports: [data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-basilevsky-2021-track-strength.json); json-pointer: /excerpts/7/quote.
  SHA-256: 61afd0ddb08122677f5779c55988c3892e8181d7151bacbf11c85ec1738e2a49
  Excerpt: – 9.9 км у Лунохода-1 (Карачевцева и др., 2012)
  Citation: Базилевский А. Т., Маленков М. И., Волов В. А., Абдрахимов А. М., Козлова Н. А., Зубарев А. Э., Надеждина И. Е. (2021). Оценка прочности лунного грунта по глубине колеи колес луноходов. Астрономический вестник 55(4), 291-315.; excerpt locator: Introduction
  Source l17-basilevsky-2021-track-strength: [Оценка прочности лунного грунта по глубине колеи колес луноходов](https://sciencejournals.ru/view-article/?j=astvest&y=2021&v=55&n=4&a=AstVest2104001Bazilevskii)
- supports: [data/sites/luna-17/evidence/l17-plescia-2010-site-context.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-plescia-2010-site-context.json); json-pointer: /excerpts/0/quote.
  SHA-256: de302815daf275f44fc9f73e258d55a925bd6aa38dcfc4adb50339abce3eebac
  Excerpt: Luna 17, which carried Lunokhod (Луноход) 1 was launched on 10 November 1970 and landed on 17 November in northwest Mare Imbrium south of Promontory Heraclides [6,7]. The landing was successful and the rover was deployed. Over the next 322 days the rover traversed 10540 m across the Imbrian-aged mare lavas of the area.
  Citation: Plescia, J. B., Robinson, M. S., Murphy, T., Jolliff, B., Lawrence, S. (2010). Context of robotic lander, rover, and sample return sites on the Moon: imaging with LROC. EPSC Abstracts 5, EPSC2010-724.; excerpt locator: Section 2
  Source l17-plescia-2010-site-context: [EPSC2010-724](https://meetingorganizer.copernicus.org/EPSC2010/EPSC2010-724.pdf)
- supports: [data/sites/luna-17/evidence/l17-abdrakhimov-2009-rifma.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-abdrakhimov-2009-rifma.json); json-pointer: /excerpts/2/quote.
  SHA-256: 46533129979cee78e0afb11cf263d3f2c596450b04c466ffa7d24ee35e4bd6af
  Excerpt: Lunokhod-1 worked 10 months and covered about 9 kilometers.
  Citation: Abdrakhimov, A. M. (2009). Re-examine Lunokhod sites: old and new geochemical data. 40th LPSC, abstract 2547.; excerpt locator: Page 1
  Source l17-abdrakhimov-2009-rifma: [LPSC 40 abstract 2547](https://www.lpi.usra.edu/meetings/lpsc2009/pdf/2547.pdf)
- supports: [data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-johnson-1971-penetrometer.json); json-pointer: /excerpts/3/quote.
  SHA-256: aa25a9935a24049bece304ed00c581c0ea55511cc44c5f7fa9436cf5f26ee03f
  Excerpt: it was announced that this unmanned vehicle had completed a 9200 meter closed-loop traverse during 6 months of lunar operations.
  Citation: Johnson, S. W., Carrier, W. D., III (1971). Soil mechanics results of Luna 16 and Lunokhod 1: a preliminary report. NASA TM X-67566, MSC-SM-71-3.; excerpt locator: PDF page 3, Analysis of Lunokhod penetrometer results
  Source l17-johnson-1971-penetrometer: [NASA TM X-67566 (NTRS 19720007196)](https://ntrs.nasa.gov/api/citations/19720007196/downloads/19720007196.pdf)
- supports: [data/sites/luna-17/evidence/l17-karachevtseva-dlr-traverse.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-karachevtseva-dlr-traverse.json); json-pointer: /excerpts/0/quote.
  SHA-256: 2ace2e994b141aacda39edbaf76e48ad63ed5cd790bdabe4bcabca4f5fabeb95
  Excerpt: We identified about 99% of the Lunokhod’s traverse, which is approx. 9.5 km long, as measured in the GIS.
  Citation: Karachevtseva, I. P., Peters, O., Oberst, J. et al. Analyses of the Lunokhod-1 Landing Site and Rover Traverse using LROC images, high resolution DEMs, and Geographical Information Systems (GIS). DLR elib 72994 (author conference paper).; excerpt locator: Lunokhod-1 area mapping and geoanalyses
  Source l17-karachevtseva-dlr-traverse: [conference paper, DLR elib 72994](https://elib.dlr.de/72994/1/Paper_Lunokhod-1_(MIIGAiK)_LastEdition.doc)

Related claim IDs: l17-track-gaps, l17-traverse-relief

## Wheel slip on level ground and slopes

Claim ID: l17-wheel-slip

Independent human review is pending.

Slyuta reports slip of the drive wheels of 0-15% on level sections, increasing to 20-30% on crater slopes. Slyuta also reports that traction gave the rover confident movement on slopes up to 20 degrees.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The excerpt gives ranges and a slope value but no uncertainties; the 20 degrees is not presented as a measured capability limit.

### Limitations

- The reported slip ranges apply to different terrain settings.

### Evidence records

- supports: [data/sites/luna-17/evidence/l17-slyuta-2014-soil.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/luna-17/evidence/l17-slyuta-2014-soil.json); json-pointer: /excerpts/4/quote.
  SHA-256: cf2a4721226023069e687b53e5cbeb0b9024232bc00218fe406b76e9349f21ec
  Excerpt: На горизонтальных участках коэффициент буксования ведущих колес из за неровностей по верхности и неоднородности реголита изменялся в пределах от 0 до 15%. На склонах кратеров бук сование увеличивалось до 20–30%. Тягово сцеп ные качества обеспечили уверенное движение лу нохода по склонам до 20°.
  Citation: Слюта Е. Н. (2014). Физико-механические свойства лунного грунта (обзор). Астрономический вестник 48(5), 358-382.; excerpt locator: Text on wheel slip
  Source l17-slyuta-2014-soil: [Физико-механические свойства лунного грунта (обзор)](https://doi.org/10.7868/S0320930X14050053)

Related claim IDs: l17-traverse-relief, l17-rut-derived-strength
