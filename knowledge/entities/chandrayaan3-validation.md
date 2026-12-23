# Chandrayaan-3 limits

Disagreements, missing data and what is not known.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:e0b1878287fa74885f43b47a91039283e4683dbfcf799e5ce1e73cc6103d424d
Default source revision: db265cd6a73c766c51ef8e8aa4eb68419fd29709

## APXS data cannot test the sulfur implantation alternative

Claim ID: ch3-isotope-gap

Independent human review is pending.

Sinha et al. report a mean S abundance of 1200 ± 200 ppm at the landing site, but state that APXS did not perform isotope-level measurements. They therefore could not examine the ³²S implantation alternative with those APXS data.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The quoted ± 200 ppm concerns elemental abundance and does not constrain isotope composition.

### Limitations

- The lack of isotope-level measurements neither confirms nor excludes ³²S implantation.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-sinha-2025-volatiles-sulfur.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-sinha-2025-volatiles-sulfur.json); json-pointer: /excerpts/3/quote.
  SHA-256: f21e788aa9f47fe0b59bede90c54f299c6fa8b15a2bce20efeedd0eed0bbe621
  Excerpt: However, the APXS experiment aboard the Chandrayaan-3 mission did not perform isotope-level measurements; therefore, this scenario cannot be examined.
  Citation: Sinha, R. K. et al. (2025). Primitive lunar mantle materials at the Chandrayaan-3 landing site. Communications Earth & Environment 6, 321.; excerpt locator: Discussion, solar-wind implantation alternative
  Source ch3-sinha-2025-volatiles-sulfur: [journal article](https://www.nature.com/articles/s43247-025-02305-1.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-sinha-2025-volatiles-sulfur.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-sinha-2025-volatiles-sulfur.json); json-pointer: /excerpts/0/quote.
  SHA-256: f21e788aa9f47fe0b59bede90c54f299c6fa8b15a2bce20efeedd0eed0bbe621
  Excerpt: the S content (mean abundance: 1200 ± 200 ppm) in the landing site is higher relative to the highland soils from Apollo 16 (290-900 ppm) and Luna 20 (800 ppm) landing sites.
  Citation: Sinha, R. K. et al. (2025). Primitive lunar mantle materials at the Chandrayaan-3 landing site. Communications Earth & Environment 6, 321.; excerpt locator: Discussion of Fig. 4
  Source ch3-sinha-2025-volatiles-sulfur: [journal article](https://www.nature.com/articles/s43247-025-02305-1.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-sinha-2025-volatiles-sulfur.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-sinha-2025-volatiles-sulfur.json); json-pointer: /excerpts/4/quote.
  SHA-256: f21e788aa9f47fe0b59bede90c54f299c6fa8b15a2bce20efeedd0eed0bbe621
  Excerpt: A different possibility (Supplementary Discussion 1), which hypothesizes 32S implantation into highland soils, would elevate S abundance while decreasing 34S values61.
  Citation: Sinha, R. K. et al. (2025). Primitive lunar mantle materials at the Chandrayaan-3 landing site. Communications Earth & Environment 6, 321.; excerpt locator: discussion, paragraph on origin of sulfur
  Source ch3-sinha-2025-volatiles-sulfur: [journal article](https://www.nature.com/articles/s43247-025-02305-1.pdf)

Related claim IDs: ch3-sulfur-abundance, ch3-libs-elements

## Common coordinate registration is not established

Claim ID: ch3-site-registration

Independent human review is pending.

Sun et al. give an initial array position of 69.3724° S, 32.3207° E, whereas Cascioli et al. list CH3 LROC and fitted positions of (32.31870, −69.37400) and (32.31832, −69.37391), respectively, in longitude E and latitude order. Tungathurthi reports ∼30 m horizontal accuracy for alignment to an LROC NAC stereo DEM, but a separate LOLA alignment moved the mapped lander feature from 5.97 km to 7.78 km from ISRO's announced coordinates. The excerpts do not establish a common registration for the reported touchdown, hop, array, and terrain positions.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The ∼30 m accuracy applies to the reported DEM alignment and is not a shared positional uncertainty for the other products.

### Limitations

- The LROC and fitted entries in Cascioli et al. are distinct from Sun et al.'s initial orbit solution.
- Cross-source coordinate differences cannot establish the physical hop distance from these excerpts.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-sun-2024-lra-first-ranging.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-sun-2024-lra-first-ranging.json); json-pointer: /excerpts/2/quote.
  SHA-256: 4d848802fee0f7e0d9f68fb5a2598f2c3ed472449ab36eda1b59c0d086b2ae70
  Excerpt: The LRA location was 69.3724° S latitude and 32.3207° E longitude, based on the initial orbit solution by the LRO Flight Dynamics team.
  Citation: Sun, X. et al. (2024). First laser ranging results from the Lunar Reconnaissance Orbiter to the miniature laser retroreflector array on Chandrayaan-3. 55th Lunar and Planetary Science Conference, abstract 2259.; excerpt locator: Results
  Source ch3-sun-2024-lra-first-ranging: [conference abstract](https://www.hou.usra.edu/meetings/lpsc2024/pdf/2259.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-cascioli-2025-lra-orbit-determination.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-cascioli-2025-lra-orbit-determination.json); json-pointer: /excerpts/1/quote.
  SHA-256: f3225b0b10b743a4092200807ddf7518960ce0910cea893558de081c39225ba8
  Excerpt: CH3 LROC Fit Difference 32.31870 32.31832 −0.00038 −69.37400 −69.37391 0.00009
  Citation: Cascioli, G. et al. (2025). First Use of Laser Ranging to Surface Retroreflectors for Orbit Determination: LRO-LOLA at the Moon. The Planetary Science Journal 6, 247.; excerpt locator: Table 4, CH3 block (columns: longitude E, latitude)
  Source ch3-cascioli-2025-lra-orbit-determination: [journal article](https://iopscience.iop.org/article/10.3847/PSJ/ae0e0b/pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-tungathurthi-2026-ohrc-dem.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-tungathurthi-2026-ohrc-dem.json); json-pointer: /excerpts/0/quote.
  SHA-256: 57cf33d79a923afd400cdbc676dde74865aff2929f3e15f5a2c838b8638907aa
  Excerpt: Geodetic alignment to an LROC NAC stereo DEM (M. R. Henriksen et al. 2017) achieves ∼30 m horizontal accuracy. Pixel-wise validation against the same surface at 3 m resolution confirms negligible vertical bias (median ∆z = +0.28 m) and robust dispersion (NMAD = 2.88 m).
  Citation: Tungathurthi, C. (2026). Geodetically Anchored 0.30 m Digital Elevation Model of the Chandrayaan-3 Vikram Landing Site from Chandrayaan-2 OHRC Stereo Imagery. arXiv:2602.14993v1.; excerpt locator: Abstract
  Source ch3-tungathurthi-2026-ohrc-dem: [preprint](https://arxiv.org/pdf/2602.14993)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-tungathurthi-2026-ohrc-dem.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-tungathurthi-2026-ohrc-dem.json); json-pointer: /excerpts/2/quote.
  SHA-256: 57cf33d79a923afd400cdbc676dde74865aff2929f3e15f5a2c838b8638907aa
  Excerpt: post-alignment verification revealed that the LOLA alignment failed to constrain horizontal position. The Vikram lander feature, which could be located in the DEM by visual inspection, moved from 5.97 km to 7.78 km from ISRO’s announced coordinates ( Indian Space Research Organisation 2023) after alignment — the procedure made horizontal positioning worse.
  Citation: Tungathurthi, C. (2026). Geodetically Anchored 0.30 m Digital Elevation Model of the Chandrayaan-3 Vikram Landing Site from Chandrayaan-2 OHRC Stereo Imagery. arXiv:2602.14993v1.; excerpt locator: Section 5.2
  Source ch3-tungathurthi-2026-ohrc-dem: [preprint](https://arxiv.org/pdf/2602.14993)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json); json-pointer: /excerpts/1/quote.
  SHA-256: 4e40342f6c31d5ff63afd2bf20b29d22fa5eb346cea9d811a3abcb9ea342559a
  Excerpt: We find that the lander has been displaced nearly ∼50 cm (−69.373464°S, 32.319811°E) away in the northwest direction from its initial
  Citation: Durga Prasad, K. et al. (2026). In Situ Temperatures, Regolith Properties, and Evidence of Erosion at Chandrayaan-3 Post-hop Location from ChaSTE Twilight Observations. The Astrophysical Journal 1001, 135.; excerpt locator: Section 2.2
  Source ch3-durgaprasad-2026-hop-twilight: [journal article](https://iopscience.iop.org/article/10.3847/1538-4357/ae5228/pdf)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-lroc-2023-landing-site.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-lroc-2023-landing-site.json); json-pointer: /excerpts/1/quote.
  SHA-256: 3b9b29390f2aa358709648a975959b4199e158e754397008868894f016687821
  Excerpt: The Chandrayaan-3 landing site is located about 600 kilometers from the south pole (69.3741°S, 32.32°E, 532 m elevation).
  Citation: Robinson, M. (2023). Chandrayaan-3 Landing Site. LROC image post 1314, NASA/GSFC/Arizona State University, 5 September 2023. NAC M1447750764LR.; excerpt locator: Second figure caption
  Source ch3-lroc-2023-landing-site: [LROC post 1314, NAC M1447750764LR](https://lroc.im-ldi.com/images/1314)

Related claim IDs: ch3-landing-coordinates, ch3-lander-hop, ch3-first-laser-return, ch3-ohrc-buffer-slopes, ch3-traverse-and-primary-data

## Touchdown time differs between papers

Claim ID: ch3-touchdown-time-disagreement

Independent human review is pending.

Vikram landed on 23 August 2023 at 12:34 UTC. ISRO’s APXS note gives 18:04 Indian Standard Time (UTC+05:30). Subtracting five hours and thirty minutes gives 12:34 UTC, in agreement with Durga Prasad et al. and Iyer et al. The 14:34 UTC value printed by Mathew et al. is a two-hour outlier.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; None of the quoted excerpts gives a timing uncertainty.

### Limitations

- Times are given to the minute. The sources do not explain why Mathew et al. give a different time.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-isro-2024-apxs-note.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-isro-2024-apxs-note.json); json-pointer: /excerpts/3/quote.
  SHA-256: 99d3a16729f63ebfdbcc19c7df9095a87b836fdfa56f517c20bfb9555c421aeb
  Excerpt: The Vikram Lander of the Chandrayaan-3 mission made the historic Moon landing on the 23rd August 2023 at 18.04 Indian time at the 69.37-degree South latitude and 32.35-degree East longitude (Shiv Shakti point).
  Citation: Indian Space Research Organisation (2024). PRL-built APXS on Pragyan Rover of Chandrayaan-3 made the First Elemental Abundance Measurements of Lunar Soil in the South Polar Region of the Moon. ISRO note, 21 August 2024.; excerpt locator: Page 1
  Source ch3-isro-2024-apxs-note: [ISRO APXS results note](https://www.isro.gov.in/media_isro/pdf/APXS_CH3.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2025-chaste-temperature.json); json-pointer: /excerpts/6/quote.
  SHA-256: 8203595511b7cfd19ec926640cb203a61ea69a20c11edcd6ca3efd413eaba003
  Excerpt: successful touch down at 12:34 UTC
  Citation: Durga Prasad, K. et al. (2025). Higher surface temperatures near south polar region of the Moon measured by ChaSTE experiment on-board Chandrayaan-3. Communications Earth & Environment 6, 153.; excerpt locator: main text, sentence 'Chandrayaan-3's Vikram lander had a successful touch down'
  Source ch3-durgaprasad-2025-chaste-temperature: [journal article](https://www.nature.com/articles/s43247-025-02114-6.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-iyer-2025-rover-path.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-iyer-2025-rover-path.json); json-pointer: /excerpts/4/quote.
  SHA-256: 036f483713cbc9a942caa3ae6d8df462a6f5746057df2803adb87c1d605e7ef3
  Excerpt: THE Chandrayaan-3 Lander landed successfully near to the south pole1,2 of the moon on 23 August 2023 at 12:34 h UTC.
  Citation: Iyer, K. V., Alurkar, M. S., Prashar, A. K., Suresh, K. & Amitabh (2025). Path tracing of the Chandrayaan-3 Rover from OHRC images. Current Science 128(6), 558-561.; excerpt locator: Page 558, Introduction
  Source ch3-iyer-2025-rover-path: [journal general article](https://www.currentscience.ac.in/Volumes/128/06/0558.pdf)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-mathew-2025-chaste-conductivity.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-mathew-2025-chaste-conductivity.json); json-pointer: /excerpts/3/quote.
  SHA-256: 40b19c1044f1a0a41c52008f131e5a104216321a9c9252023c4125284f458987
  Excerpt: The Chandrayaan 3 lander soft landed on the Moon’s surface (Fig. 6) at 69.373 ° S, 32.319 ° E on August 23, 2023, at 14:34 UTC.
  Citation: Mathew, N. et al. (2025). Thermal conductivity of high latitude lunar regolith measured by Chandra’s Surface Thermophysical Experiment (ChaSTE) onboard Chandrayaan 3 lander. Scientific Reports 15, 7535.; excerpt locator: In-situ conductivity estimation section
  Source ch3-mathew-2025-chaste-conductivity: [journal article](https://www.nature.com/articles/s41598-025-91866-4.pdf)

Related claim IDs: ch3-landing-coordinates

## Unresolved traverse and missing primary data

Claim ID: ch3-traverse-and-primary-data

Independent human review is pending.

Ray et al. report 23 APXS points on a traverse of ~103 m (Iyer et al. give approximately 101 m), but the excerpts give neither APXS point coordinates nor a continuous track, so the traverse cannot be reconstructed here. Kumar et al. describe realized flight traces without supplying the underlying flight time series in the excerpts, and Onodera and Kawamura describe analyzing about 100 natural moonquake candidates without supplying the candidate waveforms here. Iyer et al. state that their Table 2 lists coordinates of commanded in-place turns, with positional accuracy within 1 m; those coordinates are not packaged here.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The track geometry, flight time series, and candidate waveforms are unknown from the supplied excerpts.

### Limitations

- Absence from the excerpts does not establish that the data are unavailable elsewhere.
- The reported summaries cannot substitute for the underlying records.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-ray-2026-apxs-highland.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-ray-2026-apxs-highland.json); json-pointer: /excerpts/1/quote.
  SHA-256: 31206c16e8e0de565c9401cd548f7f816ea232315548c3f4389c3308dc8e516d
  Excerpt: The measurements were acquired at a total of 23 discrete points along the rover traverse of ~103 m16.
  Citation: Ray, D., Sinha, R. K., Vadawale, S. V., Shanmugam, M. & Bhardwaj, A. (2026). Chandrayaan-3 APXS measurements reveal Lunar highland compositional diversity and meteorite connections. npj Space Exploration 2, 25.; excerpt locator: Methods, APXS measurements
  Source ch3-ray-2026-apxs-highland: [journal article](https://www.nature.com/articles/s44453-026-00041-0.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-kumar-2026-powered-descent.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-kumar-2026-powered-descent.json); json-pointer: /excerpts/3/quote.
  SHA-256: 317a10f1ea00202fc6c35f0de5ddffcf4ff787982f27a9bee7c8131c560a807e
  Excerpt: The blue traces denote the performance bounds predicted by Monte Carlo simulations of the proposed guidance approach, while the black traces represent the realized flight performance, which remains well within the anticipated bounds.
  Citation: Kumar, S., Chakrabarti, D., Rallapalli, A., Bharat Kumar GVP & Kakula, A. K. (2026). Real-Time Retargeting Using Controllability Boundary for Chandrayaan-3 Lunar Landing. arXiv:2605.29412v1.; excerpt locator: Section V, discussion of Fig. 6
  Source ch3-kumar-2026-powered-descent: [preprint](https://arxiv.org/pdf/2605.29412)
- supports: [data/sites/chandrayaan-3/evidence/ch3-onodera-2025-ilsa-reanalysis.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-onodera-2025-ilsa-reanalysis.json); json-pointer: /excerpts/1/quote.
  SHA-256: bf2f203faf066c15e68586589e210e3ddfcdb93e49db65d531b24341cf7aba38
  Excerpt: To investigate the origin of about 100 natural moonquake candidates provided by the ILSA team, we analyzed them mainly in the frequency domain.
  Citation: Onodera, K. & Kawamura, T. (2025). Analysis of Chandrayaan-3 Lunar Seismic Data: Performance Evaluation and Interpretation of Potential Natural Seismic Events. Earth and Space Science. Publisher abstract as deposited with Crossref.; excerpt locator: Abstract
  Source ch3-onodera-2025-ilsa-reanalysis: [journal article (abstract)](https://api.crossref.org/works/10.1029/2025EA004307)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-iyer-2025-rover-path.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-iyer-2025-rover-path.json); json-pointer: /excerpts/0/quote.
  SHA-256: 036f483713cbc9a942caa3ae6d8df462a6f5746057df2803adb87c1d605e7ef3
  Excerpt: The Chandrayaan-3 Pragyaan Rover traversed a path of approximately 101 m on the lunar surface
  Citation: Iyer, K. V., Alurkar, M. S., Prashar, A. K., Suresh, K. & Amitabh (2025). Path tracing of the Chandrayaan-3 Rover from OHRC images. Current Science 128(6), 558-561.; excerpt locator: Abstract
  Source ch3-iyer-2025-rover-path: [journal general article](https://www.currentscience.ac.in/Volumes/128/06/0558.pdf)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-iyer-2025-rover-path.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-iyer-2025-rover-path.json); json-pointer: /excerpts/2/quote.
  SHA-256: 036f483713cbc9a942caa3ae6d8df462a6f5746057df2803adb87c1d605e7ef3
  Excerpt: The coordinates (latitude and longitude) of the center of the points where rover was commanded with an in-place rotation of 180° is given in Table 2.
  Citation: Iyer, K. V., Alurkar, M. S., Prashar, A. K., Suresh, K. & Amitabh (2025). Path tracing of the Chandrayaan-3 Rover from OHRC images. Current Science 128(6), 558-561.; excerpt locator: Page 561
  Source ch3-iyer-2025-rover-path: [journal general article](https://www.currentscience.ac.in/Volumes/128/06/0558.pdf)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-iyer-2025-rover-path.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-iyer-2025-rover-path.json); json-pointer: /excerpts/3/quote.
  SHA-256: 036f483713cbc9a942caa3ae6d8df462a6f5746057df2803adb87c1d605e7ef3
  Excerpt: The positional accuracy of these points are within 1 m (ref. 1).
  Citation: Iyer, K. V., Alurkar, M. S., Prashar, A. K., Suresh, K. & Amitabh (2025). Path tracing of the Chandrayaan-3 Rover from OHRC images. Current Science 128(6), 558-561.; excerpt locator: Page 561
  Source ch3-iyer-2025-rover-path: [journal general article](https://www.currentscience.ac.in/Volumes/128/06/0558.pdf)

Related claim IDs: ch3-apxs-traverse-sampling, ch3-powered-descent, ch3-ilsa-candidate-reanalysis, ch3-site-registration

## Published traverse lengths differ

Claim ID: ch3-traverse-length-disagreement

Independent human review is pending.

ISRO's August 2024 APXS note gives about 103 meters and Ray et al. give ~103 m for Pragyan's traverse, whereas Iyer et al. (2025) give approximately 101 m and base their path plot on the mobility commands uploaded to the rover. The two figures are recorded without resolution here.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; None of the excerpts states an uncertainty for either path length.

### Limitations

- The excerpts do not explain why the two figures differ.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-isro-2024-apxs-note.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-isro-2024-apxs-note.json); json-pointer: /excerpts/1/quote.
  SHA-256: 99d3a16729f63ebfdbcc19c7df9095a87b836fdfa56f517c20bfb9555c421aeb
  Excerpt: The Pragyan rover deployed on lunar surface explored the near-by area by traversing about 103 meters over the next ten days.
  Citation: Indian Space Research Organisation (2024). PRL-built APXS on Pragyan Rover of Chandrayaan-3 made the First Elemental Abundance Measurements of Lunar Soil in the South Polar Region of the Moon. ISRO note, 21 August 2024.; excerpt locator: Page 1
  Source ch3-isro-2024-apxs-note: [ISRO APXS results note](https://www.isro.gov.in/media_isro/pdf/APXS_CH3.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-ray-2026-apxs-highland.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-ray-2026-apxs-highland.json); json-pointer: /excerpts/1/quote.
  SHA-256: 31206c16e8e0de565c9401cd548f7f816ea232315548c3f4389c3308dc8e516d
  Excerpt: The measurements were acquired at a total of 23 discrete points along the rover traverse of ~103 m16.
  Citation: Ray, D., Sinha, R. K., Vadawale, S. V., Shanmugam, M. & Bhardwaj, A. (2026). Chandrayaan-3 APXS measurements reveal Lunar highland compositional diversity and meteorite connections. npj Space Exploration 2, 25.; excerpt locator: Methods, APXS measurements
  Source ch3-ray-2026-apxs-highland: [journal article](https://www.nature.com/articles/s44453-026-00041-0.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-iyer-2025-rover-path.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-iyer-2025-rover-path.json); json-pointer: /excerpts/0/quote.
  SHA-256: 036f483713cbc9a942caa3ae6d8df462a6f5746057df2803adb87c1d605e7ef3
  Excerpt: The Chandrayaan-3 Pragyaan Rover traversed a path of approximately 101 m on the lunar surface
  Citation: Iyer, K. V., Alurkar, M. S., Prashar, A. K., Suresh, K. & Amitabh (2025). Path tracing of the Chandrayaan-3 Rover from OHRC images. Current Science 128(6), 558-561.; excerpt locator: Abstract
  Source ch3-iyer-2025-rover-path: [journal general article](https://www.currentscience.ac.in/Volumes/128/06/0558.pdf)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-iyer-2025-rover-path.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-iyer-2025-rover-path.json); json-pointer: /excerpts/1/quote.
  SHA-256: 036f483713cbc9a942caa3ae6d8df462a6f5746057df2803adb87c1d605e7ef3
  Excerpt: This plot was based on the mobility commands uploaded to the rover through lander.
  Citation: Iyer, K. V., Alurkar, M. S., Prashar, A. K., Suresh, K. & Amitabh (2025). Path tracing of the Chandrayaan-3 Rover from OHRC images. Current Science 128(6), 558-561.; excerpt locator: Abstract
  Source ch3-iyer-2025-rover-path: [journal general article](https://www.currentscience.ac.in/Volumes/128/06/0558.pdf)

Related claim IDs: ch3-apxs-traverse-sampling, ch3-traverse-and-primary-data
