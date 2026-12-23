# Vikram lander

Landing point, descent, hop and retroreflector.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:e0b1878287fa74885f43b47a91039283e4683dbfcf799e5ce1e73cc6103d424d
Default source revision: db265cd6a73c766c51ef8e8aa4eb68419fd29709

## Nighttime laser return

Claim ID: ch3-first-laser-return

Independent human review is pending.

Sun et al. report one unambiguous nighttime detection of the retroreflector array during the LRO targeting slew on December 12, 2023, 20:00 UTC. They report an LRO-to-array range of 94,503.40 m with an expected range uncertainty of 0.20 m or better. The array consists of eight corner-cube retroreflectors on a hemispherical support 5.1 cm in diameter at the base and 1.7 cm high.

Evidence: observation; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; Sun et al. base the expected uncertainty on LOLA performance at a similar received signal level.

### Limitations

- The reported range is from LRO to the array, not a horizontal position uncertainty.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-sun-2024-lra-first-ranging.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-sun-2024-lra-first-ranging.json); json-pointer: /excerpts/0/quote.
  SHA-256: 4d848802fee0f7e0d9f68fb5a2598f2c3ed472449ab36eda1b59c0d086b2ae70
  Excerpt: We obtained one unambiguous detection of the LRA during the LRO targetting slew on December 12, 2023, 20:00 UTC. The observation was during lunar nighttime at the Chandrayaan-3 landing site.
  Citation: Sun, X. et al. (2024). First laser ranging results from the Lunar Reconnaissance Orbiter to the miniature laser retroreflector array on Chandrayaan-3. 55th Lunar and Planetary Science Conference, abstract 2259.; excerpt locator: Results
  Source ch3-sun-2024-lra-first-ranging: [conference abstract](https://www.hou.usra.edu/meetings/lpsc2024/pdf/2259.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-sun-2024-lra-first-ranging.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-sun-2024-lra-first-ranging.json); json-pointer: /excerpts/1/quote.
  SHA-256: 4d848802fee0f7e0d9f68fb5a2598f2c3ed472449ab36eda1b59c0d086b2ae70
  Excerpt: The range measured from LRO to the LRA was 94,503.40 m. The range uncertainty was expected to be 0.20 m or better based on the LOLA performance at similar received signal level.
  Citation: Sun, X. et al. (2024). First laser ranging results from the Lunar Reconnaissance Orbiter to the miniature laser retroreflector array on Chandrayaan-3. 55th Lunar and Planetary Science Conference, abstract 2259.; excerpt locator: Results
  Source ch3-sun-2024-lra-first-ranging: [conference abstract](https://www.hou.usra.edu/meetings/lpsc2024/pdf/2259.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-sun-2024-lra-first-ranging.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-sun-2024-lra-first-ranging.json); json-pointer: /excerpts/3/quote.
  SHA-256: 4d848802fee0f7e0d9f68fb5a2598f2c3ed472449ab36eda1b59c0d086b2ae70
  Excerpt: Each LRA consists of eight corner-cube retroreflectors on a hemispherical support structure which is 5.1 cm diameter at the base and 1.7 cm high.
  Citation: Sun, X. et al. (2024). First laser ranging results from the Lunar Reconnaissance Orbiter to the miniature laser retroreflector array on Chandrayaan-3. 55th Lunar and Planetary Science Conference, abstract 2259.; excerpt locator: LRA on Chandrayaan-3
  Source ch3-sun-2024-lra-first-ranging: [conference abstract](https://www.hou.usra.edu/meetings/lpsc2024/pdf/2259.pdf)

Related claim IDs: ch3-laser-success-rates, ch3-site-registration

## Hop timing and displacement

Claim ID: ch3-lander-hop

Independent human review is pending.

ISRO’s 4 September 2023 announcement, quoted by the Press Trust of India, described a rise of about 40 cm and a horizontal displacement of 30–40 cm. Durga Prasad et al. date the hop to 2 September 2023 at around 21:20 UTC (about 4 PM local lunar time). They estimate a displacement of about 50 cm northwest and give the post-hop coordinates as −69.373464°S, 32.319811°E. ISRO’s May 2026 summary also gives about 50 cm without specifying the direction.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The initial and later estimates of displacement differ. The sources do not resolve this difference or give an uncertainty for the post-hop position.

### Limitations

- The reported displacement is not derived here from coordinates published by different sources.
- The vertical rise and the distance between the two touchdown points are distinct measurements.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json); json-pointer: /excerpts/0/quote.
  SHA-256: 4e40342f6c31d5ff63afd2bf20b29d22fa5eb346cea9d811a3abcb9ea342559a
  Excerpt: The hop experiment was conducted on 2023 September 2, at around 21:20 UTC, which corresponds to ∼4 PM at local LT.
  Citation: Durga Prasad, K. et al. (2026). In Situ Temperatures, Regolith Properties, and Evidence of Erosion at Chandrayaan-3 Post-hop Location from ChaSTE Twilight Observations. The Astrophysical Journal 1001, 135.; excerpt locator: Section 2.1
  Source ch3-durgaprasad-2026-hop-twilight: [journal article](https://iopscience.iop.org/article/10.3847/1538-4357/ae5228/pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-durgaprasad-2026-hop-twilight.json); json-pointer: /excerpts/1/quote.
  SHA-256: 4e40342f6c31d5ff63afd2bf20b29d22fa5eb346cea9d811a3abcb9ea342559a
  Excerpt: We find that the lander has been displaced nearly ∼50 cm (−69.373464°S, 32.319811°E) away in the northwest direction from its initial
  Citation: Durga Prasad, K. et al. (2026). In Situ Temperatures, Regolith Properties, and Evidence of Erosion at Chandrayaan-3 Post-hop Location from ChaSTE Twilight Observations. The Astrophysical Journal 1001, 135.; excerpt locator: Section 2.2
  Source ch3-durgaprasad-2026-hop-twilight: [journal article](https://iopscience.iop.org/article/10.3847/1538-4357/ae5228/pdf)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-isro-2023-hop.json](https://github.com/uwarring82/moon-twin/blob/f8383d65087c1370ed67b9ac400cd97f3d9c4e5f/data/sites/chandrayaan-3/evidence/ch3-isro-2023-hop.json); json-pointer: /excerpts/0/quote.
  SHA-256: 8bd83dd0087ee05a328485d1451963a42c99504b7963358953e98bf7efe39f78
  Excerpt: elevated itself by about 40 cm as expected and landed safely at a distance of 30-40 cm away
  Citation: Press Trust of India (4 September 2023). Vikram lander makes soft-landing, successfully undergoes hop test: Isro. Business Standard, quoting the ISRO mission update.; excerpt locator: ISRO mission update quoted in the article
  Source ch3-isro-2023-hop: [ISRO hop announcement quoted by PTI](https://www.business-standard.com/india-news/vikram-lander-makes-soft-landing-successfully-undergoes-hop-test-isro-123090400288_1.html)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-isro-2026-hop.json](https://github.com/uwarring82/moon-twin/blob/f8383d65087c1370ed67b9ac400cd97f3d9c4e5f/data/sites/chandrayaan-3/evidence/ch3-isro-2026-hop.json); json-pointer: /excerpts/0/quote.
  SHA-256: e9cbcfcef396f431a934bfeb4ad4e670368f950becfb1e71230e5cb72176c643
  Excerpt: Vikram lander reignited its engines to perform a "hop" (~50 cm)
  Citation: Indian Space Research Organisation (18 May 2026). Chandrayaan-3 "Hop" Experiment Reveals Hidden Lunar Secrets: Scientists Uncover Regolith Heterogeneity at Moon’s South Pole.; excerpt locator: Opening paragraph
  Source ch3-isro-2026-hop: [ISRO hop science summary](https://www.isro.gov.in/Chandrayaan_3Hop_Experiment_Reveals.html)

Related claim IDs: ch3-landing-coordinates, ch3-site-registration, ch3-hop-erosion, ch3-post-hop-conductivity

## Reported landing coordinates

Claim ID: ch3-landing-coordinates

Independent human review is pending.

Kumar et al. report touchdown at 69.373560◦ S, 32.319750◦ E on August 23rd, 2023. Mathew et al. give 69.373 ° S, 32.319 ° E on August 23, 2023. The LROC caption gives 69.3741°S, 32.32°E, 532 m elevation. The IAU lists a feature center at -69.37 ° latitude and 32.32 ° longitude and gives the WKT string POINT (32.31985 -69.37345). ISRO's August 2024 APXS note gives 69.37° South and 32.35° East. LROC acquired an oblique view four days after touchdown. The published image from M1447750764LR spans 1738 m. The LROC team attributes the bright halo around Vikram to the exhaust plume interacting with fine-grained soil.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The excerpts give different coordinates without positional uncertainties or a common registration.

### Limitations

- The IAU feature center is not identified as a touchdown estimate.
- The LROC caption alone supplies the elevation.
- The image width applies to the published view only. For the conflicting times in the literature see the separate touchdown time claim.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-kumar-2026-powered-descent.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-kumar-2026-powered-descent.json); json-pointer: /excerpts/0/quote.
  SHA-256: 317a10f1ea00202fc6c35f0de5ddffcf4ff787982f27a9bee7c8131c560a807e
  Excerpt: successfully touching down near the lunar south pole on August 23rd , 2023, at Shiv Shakti Point located at latitude 69.373560◦ S and longitude 32.319750◦ E.
  Citation: Kumar, S., Chakrabarti, D., Rallapalli, A., Bharat Kumar GVP & Kakula, A. K. (2026). Real-Time Retargeting Using Controllability Boundary for Chandrayaan-3 Lunar Landing. arXiv:2605.29412v1.; excerpt locator: Section I
  Source ch3-kumar-2026-powered-descent: [preprint](https://arxiv.org/pdf/2605.29412)
- supports: [data/sites/chandrayaan-3/evidence/ch3-mathew-2025-chaste-conductivity.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-mathew-2025-chaste-conductivity.json); json-pointer: /excerpts/3/quote.
  SHA-256: 40b19c1044f1a0a41c52008f131e5a104216321a9c9252023c4125284f458987
  Excerpt: The Chandrayaan 3 lander soft landed on the Moon’s surface (Fig. 6) at 69.373 ° S, 32.319 ° E on August 23, 2023
  Citation: Mathew, N. et al. (2025). Thermal conductivity of high latitude lunar regolith measured by Chandra’s Surface Thermophysical Experiment (ChaSTE) onboard Chandrayaan 3 lander. Scientific Reports 15, 7535.; excerpt locator: In-situ conductivity estimation section
  Source ch3-mathew-2025-chaste-conductivity: [journal article](https://www.nature.com/articles/s41598-025-91866-4.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-lroc-2023-landing-site.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-lroc-2023-landing-site.json); json-pointer: /excerpts/1/quote.
  SHA-256: 3b9b29390f2aa358709648a975959b4199e158e754397008868894f016687821
  Excerpt: The Chandrayaan-3 landing site is located about 600 kilometers from the south pole (69.3741°S, 32.32°E, 532 m elevation).
  Citation: Robinson, M. (2023). Chandrayaan-3 Landing Site. LROC image post 1314, NASA/GSFC/Arizona State University, 5 September 2023. NAC M1447750764LR.; excerpt locator: Second figure caption
  Source ch3-lroc-2023-landing-site: [LROC post 1314, NAC M1447750764LR](https://lroc.im-ldi.com/images/1314)
- supports: [data/sites/chandrayaan-3/evidence/ch3-iau-2024-statio-shiv-shakti.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-iau-2024-statio-shiv-shakti.json); json-pointer: /excerpts/0/quote.
  SHA-256: 574d737f90a40e30f2f288720333c6cba1f4566ad20c2ce52357892a71b5e105
  Excerpt: Center Latitude -69.37 ° Center Longitude 32.32 ° WKT String POINT (32.31985 -69.37345)
  Citation: IAU Working Group for Planetary System Nomenclature. Statio Shiv Shakti, Feature ID 16272. Gazetteer of Planetary Nomenclature (USGS), approved 19 March 2024.; excerpt locator: Feature page, coordinate block
  Source ch3-iau-2024-statio-shiv-shakti: [Gazetteer entry 16272](https://planetarynames.wr.usgs.gov/Feature/16272)
- supports: [data/sites/chandrayaan-3/evidence/ch3-isro-2024-apxs-note.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-isro-2024-apxs-note.json); json-pointer: /excerpts/3/quote.
  SHA-256: 99d3a16729f63ebfdbcc19c7df9095a87b836fdfa56f517c20bfb9555c421aeb
  Excerpt: The Vikram Lander of the Chandrayaan-3 mission made the historic Moon landing on the 23rd August 2023 at 18.04 Indian time at the 69.37-degree South latitude and 32.35-degree East longitude (Shiv Shakti point).
  Citation: Indian Space Research Organisation (2024). PRL-built APXS on Pragyan Rover of Chandrayaan-3 made the First Elemental Abundance Measurements of Lunar Soil in the South Polar Region of the Moon. ISRO note, 21 August 2024.; excerpt locator: Page 1
  Source ch3-isro-2024-apxs-note: [ISRO APXS results note](https://www.isro.gov.in/media_isro/pdf/APXS_CH3.pdf)
- supports: [data/sites/chandrayaan-3/evidence/ch3-lroc-2023-landing-site.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-lroc-2023-landing-site.json); json-pointer: /excerpts/0/quote.
  SHA-256: 3b9b29390f2aa358709648a975959b4199e158e754397008868894f016687821
  Excerpt: LROC acquired this oblique view (42° slew angle) of the lander four days later. The bright halo around the vehicle resulted from the rocket plume interacting with the fine-grained regolith (soil).
  Citation: Robinson, M. (2023). Chandrayaan-3 Landing Site. LROC image post 1314, NASA/GSFC/Arizona State University, 5 September 2023. NAC M1447750764LR.; excerpt locator: Body text
  Source ch3-lroc-2023-landing-site: [LROC post 1314, NAC M1447750764LR](https://lroc.im-ldi.com/images/1314)
- supports: [data/sites/chandrayaan-3/evidence/ch3-lroc-2023-width.json](https://github.com/uwarring82/moon-twin/blob/f8383d65087c1370ed67b9ac400cd97f3d9c4e5f/data/sites/chandrayaan-3/evidence/ch3-lroc-2023-width.json); json-pointer: /excerpts/0/quote.
  SHA-256: 2bd80f307f08a38cb0045a9e0420ab1bb80a72f739ef102b535cfcf73312d489
  Excerpt: The image is 1738 meters wide, M1447750764LR
  Citation: Robinson, M. (2023). Chandrayaan-3 Landing Site. LROC image post 1314, NASA/GSFC/Arizona State University, 5 September 2023. NAC M1447750764LR.; excerpt locator: First image caption
  Source ch3-lroc-2023-landing-site: [LROC post 1314, NAC M1447750764LR](https://lroc.im-ldi.com/images/1314)

Related claim IDs: ch3-site-registration, ch3-lander-hop, ch3-primary-area-slopes, ch3-touchdown-time-disagreement

## Daytime and nighttime ranging success

Claim ID: ch3-laser-success-rates

Independent human review is pending.

Cascioli et al. report CH3 retroreflector ranging success rates of 31% daytime and 5% nighttime as of 2024 December.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The excerpt gives percentages without attempt counts or uncertainty intervals.

### Limitations

- The rates are reported as of 2024 December.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-cascioli-2025-lra-orbit-determination.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-cascioli-2025-lra-orbit-determination.json); json-pointer: /excerpts/0/quote.
  SHA-256: f3225b0b10b743a4092200807ddf7518960ce0910cea893558de081c39225ba8
  Excerpt: As of 2024 December, the success rates to the nominally deployed LRAs were 31% daytime and 5% nighttime for CH3 and 44% daytime and 0% nighttime for CE6 (see Table 2).
  Citation: Cascioli, G. et al. (2025). First Use of Laser Ranging to Surface Retroreflectors for Orbit Determination: LRO-LOLA at the Moon. The Planetary Science Journal 6, 247.; excerpt locator: Section 2.3.2
  Source ch3-cascioli-2025-lra-orbit-determination: [journal article](https://iopscience.iop.org/article/10.3847/PSJ/ae0e0b/pdf)

Related claim IDs: ch3-first-laser-return

## Braking, hover, and retargeting

Claim ID: ch3-powered-descent

Independent human review is pending.

Kumar et al. describe rough braking from 30 km to 7.4 km altitude, reducing most of the initial velocity (∼1.68 km/s) with four 800 N engines. They describe a second hover of up to 22 s at 150 m for hazard-camera site selection, retargeting to the hazard-free site at 60 m with zero velocity, and descent to 10 m with a commanded vertical velocity of −1 m/s.

Evidence: historical-reconstruction; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The initial velocity is approximate, the hover duration is an upper limit, and the final velocity quoted is commanded.

### Limitations

- The preprint distinguishes simulated bounds from realized flight performance, but the excerpts do not provide the flight time series.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-kumar-2026-powered-descent.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-kumar-2026-powered-descent.json); json-pointer: /excerpts/1/quote.
  SHA-256: 317a10f1ea00202fc6c35f0de5ddffcf4ff787982f27a9bee7c8131c560a807e
  Excerpt: It begins with the Rough Braking phase from 30 km to 7.4 km altitude, where most of the initial velocity (∼1.68 km/s) is reduced by firing four 800 N engines.
  Citation: Kumar, S., Chakrabarti, D., Rallapalli, A., Bharat Kumar GVP & Kakula, A. K. (2026). Real-Time Retargeting Using Controllability Boundary for Chandrayaan-3 Lunar Landing. arXiv:2605.29412v1.; excerpt locator: Section II
  Source ch3-kumar-2026-powered-descent: [preprint](https://arxiv.org/pdf/2605.29412)
- supports: [data/sites/chandrayaan-3/evidence/ch3-kumar-2026-powered-descent.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-kumar-2026-powered-descent.json); json-pointer: /excerpts/2/quote.
  SHA-256: 317a10f1ea00202fc6c35f0de5ddffcf4ff787982f27a9bee7c8131c560a807e
  Excerpt: A second hover of up to 22 s is performed at 150 m, during which the hazard camera identifies a safe landing site. Subsequently, the lander retargets to the hazard-free site at 60 m altitude with zero velocity, then descends to 10 m with a commanded vertical velocity of −1 m/s.
  Citation: Kumar, S., Chakrabarti, D., Rallapalli, A., Bharat Kumar GVP & Kakula, A. K. (2026). Real-Time Retargeting Using Controllability Boundary for Chandrayaan-3 Lunar Landing. arXiv:2605.29412v1.; excerpt locator: Section II
  Source ch3-kumar-2026-powered-descent: [preprint](https://arxiv.org/pdf/2605.29412)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-kumar-2026-powered-descent.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-kumar-2026-powered-descent.json); json-pointer: /excerpts/3/quote.
  SHA-256: 317a10f1ea00202fc6c35f0de5ddffcf4ff787982f27a9bee7c8131c560a807e
  Excerpt: The blue traces denote the performance bounds predicted by Monte Carlo simulations of the proposed guidance approach, while the black traces represent the realized flight performance, which remains well within the anticipated bounds.
  Citation: Kumar, S., Chakrabarti, D., Rallapalli, A., Bharat Kumar GVP & Kakula, A. K. (2026). Real-Time Retargeting Using Controllability Boundary for Chandrayaan-3 Lunar Landing. arXiv:2605.29412v1.; excerpt locator: Section V, discussion of Fig. 6
  Source ch3-kumar-2026-powered-descent: [preprint](https://arxiv.org/pdf/2605.29412)

Related claim IDs: ch3-landing-coordinates, ch3-traverse-and-primary-data
