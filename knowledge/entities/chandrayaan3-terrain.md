# Chandrayaan-3 terrain

Site geology and pre-landing terrain.

Each claim has a separate human review status. Keep it with the claim when citing it. No match means no matching indexed claim, not that a proposition is false. The index is not live telemetry, an independently validated answer system, or a complete account of the Moon.

Knowledge snapshot: sha256:91cee802279069400581d5a608ce56b3faa4d4319542cc55a4d175e702cdbc34
Default source revision: db265cd6a73c766c51ef8e8aa4eb68419fd29709

## Terrain slopes near the lander

Claim ID: ch3-ohrc-buffer-slopes

Independent human review is pending.

Tungathurthi reports a mean slope of 3.10◦ and a 95th percentile slope of 7.24◦ within the 250 m lander buffer. The preprint describes this buffer as flatter than the broader site.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The excerpt gives no uncertainty for these slope statistics; the 95th percentile describes the slope distribution.

### Limitations

- The result describes a buffer, not the exact lander footprint.
- The reported registration is specific to the DEM alignment used.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-tungathurthi-2026-ohrc-dem.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-tungathurthi-2026-ohrc-dem.json); json-pointer: /excerpts/1/quote.
  SHA-256: 57cf33d79a923afd400cdbc676dde74865aff2929f3e15f5a2c838b8638907aa
  Excerpt: Within the 250 m lander buffer, the mean slope decreases to 3.10◦ and the 95th percentile slope to 7.24◦ , indicating that the immediate landing zone is statistically flatter than the broader site.
  Citation: Tungathurthi, C. (2026). Geodetically Anchored 0.30 m Digital Elevation Model of the Chandrayaan-3 Vikram Landing Site from Chandrayaan-2 OHRC Stereo Imagery. arXiv:2602.14993v1.; excerpt locator: Section 4.1
  Source ch3-tungathurthi-2026-ohrc-dem: [preprint](https://arxiv.org/pdf/2602.14993)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-tungathurthi-2026-ohrc-dem.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-tungathurthi-2026-ohrc-dem.json); json-pointer: /excerpts/0/quote.
  SHA-256: 57cf33d79a923afd400cdbc676dde74865aff2929f3e15f5a2c838b8638907aa
  Excerpt: Geodetic alignment to an LROC NAC stereo DEM (M. R. Henriksen et al. 2017) achieves ∼30 m horizontal accuracy. Pixel-wise validation against the same surface at 3 m resolution confirms negligible vertical bias (median ∆z = +0.28 m) and robust dispersion (NMAD = 2.88 m).
  Citation: Tungathurthi, C. (2026). Geodetically Anchored 0.30 m Digital Elevation Model of the Chandrayaan-3 Vikram Landing Site from Chandrayaan-2 OHRC Stereo Imagery. arXiv:2602.14993v1.; excerpt locator: Abstract
  Source ch3-tungathurthi-2026-ohrc-dem: [preprint](https://arxiv.org/pdf/2602.14993)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-tungathurthi-2026-ohrc-dem.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-tungathurthi-2026-ohrc-dem.json); json-pointer: /excerpts/2/quote.
  SHA-256: 57cf33d79a923afd400cdbc676dde74865aff2929f3e15f5a2c838b8638907aa
  Excerpt: post-alignment verification revealed that the LOLA alignment failed to constrain horizontal position. The Vikram lander feature, which could be located in the DEM by visual inspection, moved from 5.97 km to 7.78 km from ISRO’s announced coordinates ( Indian Space Research Organisation 2023) after alignment — the procedure made horizontal positioning worse.
  Citation: Tungathurthi, C. (2026). Geodetically Anchored 0.30 m Digital Elevation Model of the Chandrayaan-3 Vikram Landing Site from Chandrayaan-2 OHRC Stereo Imagery. arXiv:2602.14993v1.; excerpt locator: Section 5.2
  Source ch3-tungathurthi-2026-ohrc-dem: [preprint](https://arxiv.org/pdf/2602.14993)

Related claim IDs: ch3-primary-area-slopes, ch3-site-registration

## Regional highland soil composition

Claim ID: ch3-primary-area-composition

Independent human review is pending.

Karanam et al. describe the primary landing region as having typical highland soil characteristics and report Mg (4.3 to 5.2 wt.%), Fe (4.2 to 4.9 wt.%), Ca (10-11 wt.%), and Ti (0.25-0.35wt.%).

Evidence: computed; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The excerpt gives compositional ranges but does not specify how they were determined.

### Limitations

- These are regional elemental values, not the oxide abundances reported from discrete rover APXS measurements.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-karanam-2023-landing-site-context.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-karanam-2023-landing-site-context.json); json-pointer: /excerpts/2/quote.
  SHA-256: ae579406dbb30444556a89acb2664ed52d98f8d63db29299008d112df2b25514
  Excerpt: Compositional analysis indicate that the landing region has a typical highland type of soil characteristics with Mg(4.3 to 5.2 wt.%), Fe(4.2 to 4.9 wt.%), Ca(10-11 wt.%), and Ti(0.25-0.35wt.%).
  Citation: Karanam, D. P. et al. (2023). Contextual Characterisation Study of Chandrayaan-3 Primary Landing Site. Monthly Notices of the Royal Astronomical Society: Letters 526, L116. Publisher abstract as deposited with Crossref.; excerpt locator: Abstract
  Source ch3-karanam-2023-landing-site-context: [journal article (abstract)](https://api.crossref.org/works/10.1093/mnrasl/slad106)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-ray-2026-apxs-highland.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-ray-2026-apxs-highland.json); json-pointer: /excerpts/0/quote.
  SHA-256: 31206c16e8e0de565c9401cd548f7f816ea232315548c3f4389c3308dc8e516d
  Excerpt: The Chandrayaan-3 soils are less feldspathic (Al2O3 = 26.1 ± 1.41 wt%), more maﬁc (FeO+MgO = 14.4 ± 0.67 wt%), and exhibit elevated Mg# (70) compared with global FHT averages (Al2O3 = 29.6 ± 0.6 wt%; FeO+MgO = 8.15 ± 0.59 wt%, and Mg# 65.5).
  Citation: Ray, D., Sinha, R. K., Vadawale, S. V., Shanmugam, M. & Bhardwaj, A. (2026). Chandrayaan-3 APXS measurements reveal Lunar highland compositional diversity and meteorite connections. npj Space Exploration 2, 25.; excerpt locator: Abstract
  Source ch3-ray-2026-apxs-highland: [journal article](https://www.nature.com/articles/s44453-026-00041-0.pdf)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-ray-2026-apxs-highland.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-ray-2026-apxs-highland.json); json-pointer: /excerpts/1/quote.
  SHA-256: 31206c16e8e0de565c9401cd548f7f816ea232315548c3f4389c3308dc8e516d
  Excerpt: The measurements were acquired at a total of 23 discrete points along the rover traverse of ~103 m16.
  Citation: Ray, D., Sinha, R. K., Vadawale, S. V., Shanmugam, M. & Bhardwaj, A. (2026). Chandrayaan-3 APXS measurements reveal Lunar highland compositional diversity and meteorite connections. npj Space Exploration 2, 25.; excerpt locator: Methods, APXS measurements
  Source ch3-ray-2026-apxs-highland: [journal article](https://www.nature.com/articles/s44453-026-00041-0.pdf)

Related claim IDs: ch3-primary-area-slopes, ch3-apxs-highland-composition

## Slopes in the primary landing area

Claim ID: ch3-primary-area-slopes

Independent human review is pending.

Karanam et al. place the primary landing site studied at 69.367621˚S, 32.348126 ̊E and report slopes less than 4˚ in about 78% of the landing area, with an average elevation variation of about 169m. These statistics describe a primary landing area, not the touchdown point that Kumar et al. report at 69.373560◦ S and 32.319750◦ E.

Evidence: computed; assessment: source-linked.
Applicability: unspecified; No validity interval or current condition is asserted.
Interval: not specified to not specified; specified end is exclusive.
Modes: replay, now, sandbox.
Uncertainty: unknown; The area fraction and elevation variation are approximate, and the excerpts give no uncertainty intervals for them.

### Limitations

- The area-wide slope fraction is not a slope estimate at touchdown.

### Evidence records

- supports: [data/sites/chandrayaan-3/evidence/ch3-karanam-2023-landing-site-context.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-karanam-2023-landing-site-context.json); json-pointer: /excerpts/0/quote.
  SHA-256: ae579406dbb30444556a89acb2664ed52d98f8d63db29299008d112df2b25514
  Excerpt: contextual characterization of the primary landing site(PLS) located at 69.367621˚S, 32.348126 ̊E is carried out in terms of identification, geomorphology, composition and thermophysical context using the best-ever high-resolution datasets.
  Citation: Karanam, D. P. et al. (2023). Contextual Characterisation Study of Chandrayaan-3 Primary Landing Site. Monthly Notices of the Royal Astronomical Society: Letters 526, L116. Publisher abstract as deposited with Crossref.; excerpt locator: Abstract
  Source ch3-karanam-2023-landing-site-context: [journal article (abstract)](https://api.crossref.org/works/10.1093/mnrasl/slad106)
- supports: [data/sites/chandrayaan-3/evidence/ch3-karanam-2023-landing-site-context.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-karanam-2023-landing-site-context.json); json-pointer: /excerpts/1/quote.
  SHA-256: ae579406dbb30444556a89acb2664ed52d98f8d63db29299008d112df2b25514
  Excerpt: Our geomorphological study indicates that the PLS is safe for landing with slope less than 4˚ in about 78% of landing area and an average elevation variation of about 169m.
  Citation: Karanam, D. P. et al. (2023). Contextual Characterisation Study of Chandrayaan-3 Primary Landing Site. Monthly Notices of the Royal Astronomical Society: Letters 526, L116. Publisher abstract as deposited with Crossref.; excerpt locator: Abstract
  Source ch3-karanam-2023-landing-site-context: [journal article (abstract)](https://api.crossref.org/works/10.1093/mnrasl/slad106)
- qualifies: [data/sites/chandrayaan-3/evidence/ch3-kumar-2026-powered-descent.json](https://github.com/uwarring82/moon-twin/blob/db265cd6a73c766c51ef8e8aa4eb68419fd29709/data/sites/chandrayaan-3/evidence/ch3-kumar-2026-powered-descent.json); json-pointer: /excerpts/0/quote.
  SHA-256: 317a10f1ea00202fc6c35f0de5ddffcf4ff787982f27a9bee7c8131c560a807e
  Excerpt: successfully touching down near the lunar south pole on August 23rd , 2023, at Shiv Shakti Point located at latitude 69.373560◦ S and longitude 32.319750◦ E.
  Citation: Kumar, S., Chakrabarti, D., Rallapalli, A., Bharat Kumar GVP & Kakula, A. K. (2026). Real-Time Retargeting Using Controllability Boundary for Chandrayaan-3 Lunar Landing. arXiv:2605.29412v1.; excerpt locator: Section I
  Source ch3-kumar-2026-powered-descent: [preprint](https://arxiv.org/pdf/2605.29412)

Related claim IDs: ch3-landing-coordinates, ch3-primary-area-composition, ch3-ohrc-buffer-slopes
